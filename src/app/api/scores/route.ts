import { NextResponse } from "next/server";
import { addScoreSchema } from "@/lib/validation";
import { requireActiveSubscription, requireUser } from "@/lib/auth";

export async function GET() {
  const required = await requireUser();
  if (required.response) {
    return required.response;
  }

  const { data, error } = await required.supabase
    .from("scores")
    .select("id, value, score_date, created_at")
    .eq("user_id", required.user!.id)
    .order("score_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ scores: data });
}

export async function POST(request: Request) {
  const required = await requireUser();
  if (required.response) {
    return required.response;
  }

  const subscriptionResponse = await requireActiveSubscription(required.user!.id);
  if (subscriptionResponse) {
    return subscriptionResponse;
  }

  const body = await request.json().catch(() => null);
  const parsed = addScoreSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { error } = await required.supabase.rpc("add_score", {
    p_score_date: parsed.data.date,
    p_value: parsed.data.value,
  });

  if (error) {
    if (error.message.toLowerCase().includes("duplicate")) {
      return NextResponse.json(
        { error: "A score already exists for this date" },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const { data } = await required.supabase
    .from("scores")
    .select("id, value, score_date, created_at")
    .eq("user_id", required.user!.id)
    .order("score_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(5);

  return NextResponse.json({ scores: data });
}
