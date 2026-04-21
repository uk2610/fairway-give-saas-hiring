import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const required = await requireAdmin();
  if (required.response) {
    return required.response;
  }

  const { data, error } = await required.supabase
    .from("users")
    .select(
      "id, full_name, role, selected_charity_id, contribution_percentage, created_at, subscriptions(status, plan_type, expiry_date)"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ users: data });
}
