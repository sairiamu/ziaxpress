import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "@/lib/env/client";
import { getSupabaseServiceRoleKey } from "@/lib/env/server";
import type { Database } from "./database.types";

// This client intentionally bypasses RLS and is reserved for audited server-side admin operations.
export function createSupabaseAdminClient() {
  const { NEXT_PUBLIC_SUPABASE_URL } = getSupabasePublicEnv();
  return createClient<Database>(NEXT_PUBLIC_SUPABASE_URL, getSupabaseServiceRoleKey(), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
