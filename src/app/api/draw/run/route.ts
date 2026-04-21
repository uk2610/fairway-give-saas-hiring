import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  amountFromTier,
  computeMatchCount,
  generateUniqueDrawNumbers,
  getMonthStartISO,
  tierFromMatchCount,
} from "@/lib/utils";

export async function POST() {
  const required = await requireAdmin();
  if (required.response) {
    return required.response;
  }

  const monthStart = getMonthStartISO();
  const today = new Date().toISOString().slice(0, 10);

  const { data: existingDraw } = await required.supabase
    .from("draws")
    .select("id")
    .eq("draw_month", monthStart)
    .maybeSingle();

  if (existingDraw) {
    return NextResponse.json(
      { error: "Draw already exists for this month" },
      { status: 409 }
    );
  }

  const drawNumbers = generateUniqueDrawNumbers();
  const { data: draw, error: drawError } = await required.supabase
    .from("draws")
    .insert({
      draw_month: monthStart,
      numbers: drawNumbers,
      triggered_by: required.user!.id,
    })
    .select("id, draw_month, numbers, created_at")
    .single();

  if (drawError || !draw) {
    return NextResponse.json(
      { error: drawError?.message || "Unable to create draw" },
      { status: 400 }
    );
  }

  const { data: activeSubs, error: subsError } = await required.supabase
    .from("subscriptions")
    .select("user_id")
    .eq("status", "active")
    .gte("expiry_date", today);

  if (subsError) {
    return NextResponse.json({ error: subsError.message }, { status: 400 });
  }

  const userIds = activeSubs.map((row) => row.user_id);
  if (userIds.length === 0) {
    return NextResponse.json({ draw, winnersCreated: 0, message: "No active subscriptions" });
  }

  const { data: allScores, error: scoresError } = await required.supabase
    .from("scores")
    .select("user_id, value, score_date, created_at")
    .in("user_id", userIds)
    .order("score_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (scoresError) {
    return NextResponse.json({ error: scoresError.message }, { status: 400 });
  }

  const groupedScores = new Map<string, number[]>();

  allScores.forEach((score) => {
    const current = groupedScores.get(score.user_id) ?? [];
    if (current.length < 5) {
      current.push(score.value);
      groupedScores.set(score.user_id, current);
    }
  });

  const winnersPayload: {
    draw_id: string;
    user_id: string;
    match_count: number;
    tier: "jackpot" | "tier2" | "tier3";
    amount: number;
  }[] = [];

  groupedScores.forEach((playerNumbers, userId) => {
    const matchCount = computeMatchCount(playerNumbers, drawNumbers);
    const tier = tierFromMatchCount(matchCount);

    if (tier) {
      winnersPayload.push({
        draw_id: draw.id,
        user_id: userId,
        match_count: matchCount,
        tier,
        amount: amountFromTier(tier),
      });
    }
  });

  if (winnersPayload.length > 0) {
    const { error: winnersError } = await required.supabase
      .from("winners")
      .insert(winnersPayload);

    if (winnersError) {
      return NextResponse.json({ error: winnersError.message }, { status: 400 });
    }
  }

  return NextResponse.json({
    draw,
    winnersCreated: winnersPayload.length,
    message: winnersPayload.length === 0 ? "No winners this month" : undefined,
  });
}
