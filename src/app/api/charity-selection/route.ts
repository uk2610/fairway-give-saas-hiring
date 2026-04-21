import { NextResponse } from "next/server";
import { requireActiveSubscription, requireUser } from "@/lib/auth";
import { charitySelectionSchema } from "@/lib/validation";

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
  const parsed = charitySelectionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { data: charity } = await required.supabase
    .from("charities")
    .select("id")
    .eq("id", parsed.data.charityId)
    .eq("is_active", true)
    .single();

  if (!charity) {
    return NextResponse.json({ error: "Invalid charity selection" }, { status: 400 });
  }

  const { error } = await required.supabase
    .from("users")
    .update({
      selected_charity_id: parsed.data.charityId,
      contribution_percentage: parsed.data.contributionPercentage,
    })
    .eq("id", required.user!.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ message: "Charity selection updated" });
}
