/** The ungraded "which assistant will you use" answer; stays on this device. */
const KEY = "assistant:v1";

export function rememberAssistant(assistant: string, via: string | null) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ assistant, via }));
  } catch {
    // Storage blocked: nothing to remember.
  }
}

export function forgetAssistant() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: nothing was stored.
  }
}
