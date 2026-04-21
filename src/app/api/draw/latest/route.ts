import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";

export async function GET() {
  const required = await requireUser();
  if (required.response) {
    return required.response;
  }

  const { data: draw, error: drawError } = await required.supabase
    .from("draws")
    .select("id, draw_month, numbers, created_at")
    .order("draw_month", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (drawError) {
    return NextResponse.json({ error: drawError.message }, { status: 400 });
  }

  const { data: winners, error: winnersError } = await required.supabase
    .from("winners")
    .select("id, draw_id, user_id, match_count, tier, amount, proof_url, proof_status, created_at")
    .eq("user_id", required.user!.id)
    .order("created_at", { ascending: false });

  if (winnersError) {
    return NextResponse.json({ error: winnersError.message }, { status: 400 });
  }

  const totalWinnings = winners.reduce((sum, winner) => sum + Number(winner.amount), 0);

  return NextResponse.json({ draw, winners, totalWinnings });
}
