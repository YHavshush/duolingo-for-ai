import { createBrowserClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";

export function createClient() {
  const env = supabaseEnv();
  return env ? createBrowserClient(env.url, env.key) : null;
}

/** A client that keeps its session to itself: it signs nobody in on this device. */
export function createSideClient() {
  const env = supabaseEnv()!;
  return createPlainClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "aside" },
  });
}
