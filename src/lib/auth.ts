import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const ADMIN_EMAIL = "admin@test.com";

async function getOrCreateProfile(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
  fullName: string | null
) {
  const { data: profile, error } = await supabase
    .from("users")
    .select("id, full_name, role, selected_charity_id, contribution_percentage")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (profile) {
    return profile;
  }

  const { error: insertError } = await supabase.from("users").insert({
    id: userId,
    full_name: fullName,
  });

  if (insertError) {
    throw insertError;
  }

  const { data: createdProfile, error: fetchError } = await supabase
    .from("users")
    .select("id, full_name, role, selected_charity_id, contribution_percentage")
    .eq("id", userId)
    .single();

  if (fetchError) {
    throw fetchError;
  }

  return createdProfile;
}

export async function requireUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      user: null,
      supabase,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const profile = await getOrCreateProfile(
    supabase,
    user.id,
    user.user_metadata?.full_name ?? user.user_metadata?.name ?? null
  );

  return { user, profile, supabase, response: null };
}

export async function requireAdmin() {
  const required = await requireUser();
  if (!required.user || required.response) {
    return required;
  }

  if (required.user.email?.toLowerCase() !== ADMIN_EMAIL) {
    return {
      ...required,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  if (required.profile?.role !== "admin") {
    await required.supabase
      .from("users")
      .update({ role: "admin" })
      .eq("id", required.user.id);
  }

  return required;
}

export async function checkSubscription(userId: string) {
  const supabase = await createServerSupabaseClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data: subscription, error } = await supabase
    .from("subscriptions")
    .select("id, user_id, plan_type, status, expiry_date")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return { active: false, subscription: null, error };
  }

  const active =
    subscription?.status === "active" &&
    typeof subscription.expiry_date === "string" &&
    subscription.expiry_date >= today;

  return { active, subscription: subscription ?? null, error: null };
}

export async function requireActiveSubscription(userId: string) {
  const { active } = await checkSubscription(userId);

  if (!active) {
    return NextResponse.json(
      { error: "Inactive subscription" },
      { status: 403 }
    );
  }

  return null;
}
