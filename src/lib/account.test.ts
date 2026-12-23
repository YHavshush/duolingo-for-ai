import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { deleteAccount } from "./account";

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
