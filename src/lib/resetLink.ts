import type { Session, SupabaseClient } from "@supabase/supabase-js";

/** The link's account, checked but not yet signed in here. */
export type Checked = { tokenHash: string; session: Session };

/**
 * Opens a "Wachtwoord vergeten?" link. It may belong to someone else than who is signed in here,
 * so then the token is first checked on the side, without signing anyone in on this device.
 * Someone else is signed out the usual way before the link's account takes their place: that
 * saves their progress, and throws when it can't, unless `anyway`.
 */
export async function openResetLink(
  { supabase, aside, signOut }: {
    supabase: SupabaseClient;
    /** A client that keeps its session to itself. */
    aside: () => SupabaseClient;
    signOut: (anyway: boolean) => Promise<void>;
  },
  /** The token works once, so a second tap needs what the first one got. */
  kept: { current: Checked | null },
  tokenHash: string,
  anyway: boolean,
) {
  const signedIn = async () => (await supabase.auth.getSession()).data.session?.user.id;
  let session = kept.current?.tokenHash === tokenHash ? kept.current.session : null;
  if (!session) {
    const elsewhere = !!(await signedIn());
    const client = elsewhere ? aside() : supabase;
    const { data, error } = await client.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
    if (error) throw error;
    if (!elsewhere) return;
    session = data.session!;
    kept.current = { tokenHash, session };
  }
  const current = await signedIn();
  if (current && current !== session.user.id) await signOut(anyway);
  const { error } = await supabase.auth.setSession(session);
  if (error) throw error;
  kept.current = null;
}
