import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { submitWinnerProofSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const required = await requireUser();
  if (required.response) {
    return required.response;
  }

  const body = await request.json().catch(() => null);
  const parsed = submitWinnerProofSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { data: winner } = await required.supabase
    .from("winners")
    .select("id, user_id")
    .eq("id", parsed.data.winnerId)
    .single();

  if (!winner || winner.user_id !== required.user!.id) {
    return NextResponse.json({ error: "Winner not found" }, { status: 404 });
  }

  const { data, error } = await required.supabase
    .from("winners")
    .update({ proof_url: parsed.data.proofUrl, proof_status: "pending" })
    .eq("id", parsed.data.winnerId)
    .select("id, proof_url, proof_status")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ winner: data });
}
