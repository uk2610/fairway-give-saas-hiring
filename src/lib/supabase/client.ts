"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseClientKey, getSupabaseUrl } from "@/lib/env";

export function createClient() {
  return createBrowserClient(getSupabaseUrl(), getSupabaseClientKey());
}
