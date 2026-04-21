import { CharitySelector } from "@/components/CharitySelector";
import { DrawPanel } from "@/components/DrawPanel";
import { NavBar } from "@/components/NavBar";
import { ScoreManager } from "@/components/ScoreManager";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: subscription, error: subscriptionError } = await supabase
    .from("subscriptions")
    .select("status, plan_type, expiry_date")
    .eq("user_id", user?.id ?? "")
    .maybeSingle();

  const setupIncomplete =
    typeof subscriptionError?.message === "string" &&
    (subscriptionError.message.includes("does not exist") ||
      subscriptionError.message.includes("schema cache") ||
      subscriptionError.message.includes("relation"));

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar authenticated />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-900">Member dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">
            Subscription: {subscription?.status ?? "inactive"} | Plan: {subscription?.plan_type ?? "n/a"} | Expiry: {subscription?.expiry_date ?? "n/a"}
          </p>
          {setupIncomplete && (
            <p className="mt-2 text-sm text-amber-700">
              Supabase database setup is incomplete. Run supabase/schema.sql, then refresh.
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <a href="/admin" className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
              Open admin portal
            </a>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <ScoreManager />
          <CharitySelector />
        </div>

        <DrawPanel />
      </main>
    </div>
  );
}
