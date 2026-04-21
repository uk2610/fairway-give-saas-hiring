import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getPlanExpiry } from "@/lib/utils";
import { signUpSchema } from "@/lib/validation";

const ADMIN_EMAIL = "admin@test.com";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = signUpSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
      },
    },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (data.user?.id) {
    const adminSupabase = createAdminSupabaseClient();
    const targetClient = adminSupabase ?? supabase;

    const { error: subscriptionError } = await targetClient
      .from("subscriptions")
      .upsert(
        {
          user_id: data.user.id,
          plan_type: "monthly",
          status: "active",
          expiry_date: getPlanExpiry("monthly"),
        },
        { onConflict: "user_id" }
      );

    if (subscriptionError) {
      return NextResponse.json({ error: subscriptionError.message }, { status: 400 });
    }

    if (parsed.data.email.toLowerCase() === ADMIN_EMAIL) {
      await targetClient
        .from("users")
        .update({ role: "admin" })
        .eq("id", data.user.id);
    }
  }

  return NextResponse.json({
    userId: data.user?.id ?? null,
    message: "Signup successful. If email confirmation is enabled, verify your email.",
  });
}
