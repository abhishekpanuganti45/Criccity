import { createClient, type SupabaseClient } from "@supabase/supabase-js"

/**
 * Service-role client — bypasses RLS. Server-only: never import this from a
 * client component. Used by the Stats Service and scorecard-upload actions,
 * which are the only code paths allowed to write to derived tables.
 */
export function createAdminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables"
    )
  }

  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  })
}
