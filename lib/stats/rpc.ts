import type { SupabaseClient } from "@supabase/supabase-js"

/** Thin wrapper so every service reports failures with the function name attached. */
export async function callRefreshFn(
  db: SupabaseClient,
  fnName: string,
  args: Record<string, string | null>
): Promise<void> {
  const { error } = await db.rpc(fnName, args)
  if (error) {
    throw new Error(`${fnName} failed: ${error.message}`)
  }
}
