import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { planSchema } from "@/lib/validation";
import { getPlanExpiry } from "@/lib/utils";

export async function POST(request: Request) {
  const required = await requireUser();
  if (required.response) {
    return required.response;
  }

  const body = await request.json().catch(() => null);
  const parsed = planSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const expiryDate = getPlanExpiry(parsed.data.planType);

  const { data, error } = await required.supabase
    .from("subscriptions")
    .upsert(
      {
        user_id: required.user!.id,
        plan_type: parsed.data.planType,
        status: "active",
        expiry_date: expiryDate,
      },
      { onConflict: "user_id" }
    )
    .select("id, user_id, plan_type, status, expiry_date")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ subscription: data });
}
