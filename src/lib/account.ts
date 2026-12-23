import type { SupabaseClient } from "@supabase/supabase-js";

/** Deletes the signed-in user's account and data, then ends the session on this device. */
export async function deleteAccount(supabase: SupabaseClient) {
  const { error } = await supabase.rpc("delete_my_account");
  if (error) throw error;
  // The user no longer exists, so this only has the local session to clear.
  await supabase.auth.signOut({ scope: "local" });
}
