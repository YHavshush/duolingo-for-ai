import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { openResetLink, type Checked } from "./resetLink";

/** A device with `user` signed in, and a mailed link for the account "link". */
function device(user: string | null, { unsaved = false, dead = false } = {}) {
  const log: string[] = [];
  let used = false;
  const state = { user };
  const verify = async () => {
    if (used || dead) return { data: { session: null }, error: new Error("otp_expired") };
    used = true;
    return { data: { session: { user: { id: "link" } } }, error: null };
  };
  const supabase = {
    auth: {
      getSession: async () => ({ data: { session: state.user ? { user: { id: state.user } } : null } }),
      verifyOtp: async () => {
        const result = await verify();
        if (result.data.session) state.user = "link";
        return result;
      },
      setSession: async (session: { user: { id: string } }) => {
        log.push("switch");
        state.user = session.user.id;
        return { error: null };
      },
    },
  } as unknown as SupabaseClient;
  /** As the button: saves first, and empties the device. */
  const signOut = async (anyway: boolean) => {
    if (unsaved && !anyway) throw new Error("unsaved");
    log.push(`${unsaved ? "dropped" : "saved"} and signed out ${state.user}`);
    state.user = null;
  };
  const kept: { current: Checked | null } = { current: null };
  const open = (anyway = false) =>
    openResetLink({ supabase, aside: () => ({ auth: { verifyOtp: verify } }) as unknown as SupabaseClient, signOut }, kept, "token", anyway);
  return { open, log, state };
}

describe("opening a password reset link", () => {
  it("signs in where nobody was", async () => {
    const d = device(null);
    await d.open();
    expect(d.state.user).toBe("link");
  });

  it("asks nothing extra for the account that is signed in", async () => {
    const d = device("link", { unsaved: true });
    await d.open();
    expect(d.state.user).toBe("link");
    expect(d.log).toEqual(["switch"]);
  });

  it("saves someone else and signs them out before switching", async () => {
    const d = device("other");
    await d.open();
    expect(d.log).toEqual(["saved and signed out other", "switch"]);
    expect(d.state.user).toBe("link");
  });

  it("does not switch without another tap when they cannot be saved", async () => {
    const d = device("other", { unsaved: true });
    await expect(d.open()).rejects.toThrow("unsaved");
    expect(d.state.user).toBe("other");
    expect(d.log).toEqual([]);
    // The token works once: the second tap uses what the first one checked.
    await d.open(true);
    expect(d.log).toEqual(["dropped and signed out other", "switch"]);
    expect(d.state.user).toBe("link");
  });

  it("leaves everyone as they are when the link is dead", async () => {
    const d = device("other", { dead: true });
    await expect(d.open()).rejects.toThrow("otp_expired");
    expect(d.state.user).toBe("other");
    expect(d.log).toEqual([]);
  });
});
