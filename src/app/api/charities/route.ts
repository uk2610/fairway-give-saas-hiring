import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";

export async function GET() {
  const required = await requireUser();
  if (required.response) {
    return required.response;
  }

  const [{ data: charities, error: charitiesError }, { data: user, error: userError }] =
    await Promise.all([
      required.supabase
        .from("charities")
        .select("id, name, description, is_active")
        .eq("is_active", true)
        .order("name", { ascending: true }),
      required.supabase
        .from("users")
        .select("selected_charity_id, contribution_percentage")
        .eq("id", required.user!.id)
        .single(),
    ]);

  if (charitiesError || userError) {
    return NextResponse.json(
      { error: charitiesError?.message || userError?.message || "Query failed" },
      { status: 400 }
    );
  }

  return NextResponse.json({
    charities,
    selection: {
      charityId: user.selected_charity_id,
      contributionPercentage: Number(user.contribution_percentage),
    },
  });
}
