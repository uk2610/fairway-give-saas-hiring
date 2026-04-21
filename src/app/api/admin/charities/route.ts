import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createCharitySchema, updateCharitySchema } from "@/lib/validation";

export async function GET() {
  const required = await requireAdmin();
  if (required.response) {
    return required.response;
  }

  const { data, error } = await required.supabase
    .from("charities")
    .select("id, name, description, is_active, created_at")
    .order("name", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ charities: data });
}

export async function POST(request: Request) {
  const required = await requireAdmin();
  if (required.response) {
    return required.response;
  }

  const body = await request.json().catch(() => null);
  const parsed = createCharitySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { data, error } = await required.supabase
    .from("charities")
    .insert({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      is_active: parsed.data.isActive ?? true,
    })
    .select("id, name, description, is_active")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ charity: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const required = await requireAdmin();
  if (required.response) {
    return required.response;
  }

  const body = await request.json().catch(() => null);
  const parsed = updateCharitySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const payload: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) {
    payload.name = parsed.data.name;
  }
  if (parsed.data.description !== undefined) {
    payload.description = parsed.data.description;
  }
  if (parsed.data.isActive !== undefined) {
    payload.is_active = parsed.data.isActive;
  }

  const { data, error } = await required.supabase
    .from("charities")
    .update(payload)
    .eq("id", parsed.data.id)
    .select("id, name, description, is_active")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ charity: data });
}
