import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateWinnerProofSchema } from "@/lib/validation";

export async function GET() {
  const required = await requireAdmin();
  if (required.response) {
    return required.response;
  }

  const { data, error } = await required.supabase
    .from("winners")
    .select(
      "id, draw_id, user_id, match_count, tier, amount, proof_url, proof_status, created_at, users(full_name), draws(draw_month, numbers)"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ winners: data });
}

export async function PATCH(request: Request) {
  const required = await requireAdmin();
  if (required.response) {
    return required.response;
  }

  const body = await request.json().catch(() => null);
  const parsed = updateWinnerProofSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { data, error } = await required.supabase
    .from("winners")
    .update({ proof_status: parsed.data.proofStatus })
    .eq("id", parsed.data.winnerId)
    .select("id, proof_status")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ winner: data });
}
