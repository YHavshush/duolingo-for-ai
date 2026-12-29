import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { afterAuth, deleteAccount } from "./account";

function client(error: Error | null) {
  const rpc = vi.fn(async () => ({ error }));
  const signOut = vi.fn(async () => ({ error: null }));
  return { rpc, signOut, supabase: { rpc, auth: { signOut } } as unknown as SupabaseClient };
}

describe("deleting an account", () => {
  it("calls the database function and then signs out on this device", async () => {
    const { rpc, signOut, supabase } = client(null);
    await deleteAccount(supabase);
    expect(rpc).toHaveBeenCalledWith("delete_my_account");
    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(rpc.mock.invocationCallOrder[0]).toBeLessThan(signOut.mock.invocationCallOrder[0]);
  });
  it("stays signed in and reports when deletion fails", async () => {
    const { signOut, supabase } = client(new Error("offline"));
    await expect(deleteAccount(supabase)).rejects.toThrow("offline");
    expect(signOut).not.toHaveBeenCalled();
  });
});

describe("after signing up", () => {
  it("continues to the lesson that was asked for", () => {
    expect(afterAuth("/les/0.2")).toBe("/les/0.2");
    expect(afterAuth("/les/1.check")).toBe("/les/1.check");
  });
  it("continues to the settings", () => {
    expect(afterAuth("/instellingen")).toBe("/instellingen");
  });
  it("goes to the path for anything else", () => {
    for (const next of [null, "", "https://example.com", "//example.com", "/les/0.2/../..", "/account"])
      expect(afterAuth(next), String(next)).toBe("/");
  });
});
