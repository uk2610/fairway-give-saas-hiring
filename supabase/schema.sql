create extension if not exists pgcrypto;

create type public.plan_type as enum ('monthly', 'yearly');
create type public.subscription_status as enum ('active', 'inactive');
create type public.winner_tier as enum ('jackpot', 'tier2', 'tier3');
create type public.proof_status as enum ('pending', 'approved', 'rejected');

create table public.charities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  selected_charity_id uuid references public.charities(id) on delete set null,
  contribution_percentage numeric(5,2) not null default 10.00 check (contribution_percentage >= 10 and contribution_percentage <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  plan_type public.plan_type not null,
  status public.subscription_status not null default 'inactive',
  expiry_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  value int not null check (value >= 1 and value <= 45),
  score_date date not null,
  created_at timestamptz not null default now(),
  unique (user_id, score_date)
);

create or replace function public.is_valid_draw_numbers(nums int[])
returns boolean
language sql
immutable
as $$
  select
    array_length(nums, 1) = 5
    and (
      select count(distinct n) from unnest(nums) n
    ) = 5
    and coalesce((
      select bool_and(n between 1 and 45) from unnest(nums) n
    ), false);
$$;

create table public.draws (
  id uuid primary key default gen_random_uuid(),
  draw_month date not null unique,
  numbers int[] not null,
  triggered_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (public.is_valid_draw_numbers(numbers))
);

create table public.winners (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  match_count int not null check (match_count between 3 and 5),
  tier public.winner_tier not null,
  amount numeric(12,2) not null default 0,
  proof_url text,
  proof_status public.proof_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique (draw_id, user_id)
);

create index subscriptions_user_status_idx on public.subscriptions (user_id, status, expiry_date);
create index scores_user_date_idx on public.scores (user_id, score_date desc);
create index winners_user_idx on public.winners (user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger users_updated_at
before update on public.users
for each row execute function public.set_updated_at();

create trigger subscriptions_updated_at
before update on public.subscriptions
for each row execute function public.set_updated_at();

create or replace function public.handle_auth_user_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));

  insert into public.subscriptions (user_id, plan_type, status, expiry_date)
  values (new.id, 'monthly', 'active', (current_date + interval '30 days')::date)
  on conflict (user_id) do update
    set
      plan_type = excluded.plan_type,
      status = excluded.status,
      expiry_date = excluded.expiry_date;

  if lower(coalesce(new.email, '')) = 'admin@test.com' then
    update public.users set role = 'admin' where id = new.id;
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_auth_user_created();

create or replace function public.is_admin(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users u where u.id = p_user_id and u.role = 'admin'
  );
$$;

create or replace function public.add_score(p_score_date date, p_value int)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  if p_value < 1 or p_value > 45 then
    raise exception 'Score value must be between 1 and 45';
  end if;

  insert into public.scores (user_id, value, score_date)
  values (v_user_id, p_value, p_score_date);

  delete from public.scores s
  using (
    select id
    from (
      select id,
             row_number() over (partition by user_id order by score_date desc, created_at desc) as rn
      from public.scores
      where user_id = v_user_id
    ) ranked
    where ranked.rn > 5
  ) stale
  where s.id = stale.id;
end;
$$;

alter table public.users enable row level security;
alter table public.subscriptions enable row level security;
alter table public.scores enable row level security;
alter table public.charities enable row level security;
alter table public.draws enable row level security;
alter table public.winners enable row level security;

create policy users_select_own_or_admin on public.users
for select
using (id = auth.uid() or public.is_admin(auth.uid()));

create policy users_update_own_or_admin on public.users
for update
using (id = auth.uid() or public.is_admin(auth.uid()))
with check (id = auth.uid() or public.is_admin(auth.uid()));

create policy users_insert_self on public.users
for insert
with check (id = auth.uid());

create policy subscriptions_own_or_admin on public.subscriptions
for all
using (user_id = auth.uid() or public.is_admin(auth.uid()))
with check (user_id = auth.uid() or public.is_admin(auth.uid()));

create policy scores_own_or_admin on public.scores
for all
using (user_id = auth.uid() or public.is_admin(auth.uid()))
with check (user_id = auth.uid() or public.is_admin(auth.uid()));

create policy charities_read_all_authenticated on public.charities
for select
using (auth.uid() is not null);

create policy charities_admin_manage on public.charities
for all
using (public.is_admin(auth.uid()))
with check (public.is_admin(auth.uid()));

create policy draws_read_authenticated on public.draws
for select
using (auth.uid() is not null);

create policy draws_admin_insert on public.draws
for insert
with check (public.is_admin(auth.uid()));

create policy winners_read_own_or_admin on public.winners
for select
using (user_id = auth.uid() or public.is_admin(auth.uid()));

create policy winners_update_own_or_admin on public.winners
for update
using (user_id = auth.uid() or public.is_admin(auth.uid()))
with check (user_id = auth.uid() or public.is_admin(auth.uid()));

create policy winners_admin_insert on public.winners
for insert
with check (public.is_admin(auth.uid()));

insert into public.charities (name, description, is_active)
values
('Clean Water Fund', 'Supports clean water infrastructure projects.', true),
('Youth Learning Trust', 'Provides educational grants for underserved youth.', true),
('Community Health Network', 'Funds local preventive healthcare initiatives.', true);
