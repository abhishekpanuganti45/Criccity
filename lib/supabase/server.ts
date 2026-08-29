import { createClient, type SupabaseClient } from "@supabase/supabase-js"

/**
 * Anon-key client for server-side read-only queries. Respects RLS
 * (all public tables have "public read" policies). Safe to use in
 * Server Components and Route Handlers.
 */
export function createServerClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables"
    )
  }

  return createClient(url, anonKey, {
    auth: { persistSession: false },
  })
}
