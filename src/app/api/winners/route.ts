import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";

export async function GET() {
  const required = await requireUser();
  if (required.response) {
    return required.response;
  }

  const { data: winners, error } = await required.supabase
    .from("winners")
    .select("id, draw_id, user_id, match_count, tier, amount, proof_status, created_at")
    .eq("user_id", required.user!.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const totalWinnings = winners.reduce((sum, winner) => sum + Number(winner.amount), 0);

  return NextResponse.json({ winners, totalWinnings });
}
