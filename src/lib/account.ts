import type { SupabaseClient } from "@supabase/supabase-js";

/** Deletes the signed-in user's account and data, then ends the session on this device. */
export async function deleteAccount(supabase: SupabaseClient) {
  const { error } = await supabase.rpc("delete_my_account");
  if (error) throw error;
  // The user no longer exists, so this only has the local session to clear.
  await supabase.auth.signOut({ scope: "local" });
}

/** Where to go after signing up or in: the lesson or the settings in `?next=`, else the path. Nothing else is followed. */
export function afterAuth(next: string | null): string {
  return next && /^\/(les\/\d+\.(\d+|check)|instellingen)$/.test(next) ? next : "/";
}
