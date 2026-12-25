"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { isStopToken } from "@/lib/reminder";
import { useAccount } from "./AccountProvider";
import { Message } from "./PasswordScreen";

/** Where the link in a reminder mail leads. */
export function StopReminderScreen() {
  const token = useSearchParams().get("stop");
  const guest = useAccount().status === "guest";
  if (!isStopToken(token)) {
    return (
      <Message pose="idle" title="Herinneringen uitzetten?" text={guest ? "Log in, dan kan dat bij Instellingen." : "Dat kan bij Instellingen."}>
        <Link href={guest ? "/inloggen?next=/instellingen" : "/instellingen"} className="btn">
          {guest ? "Inloggen" : "Naar Instellingen"}
        </Link>
      </Message>
    );
  }
  return <Stop key={token} token={token} />;
}

function Stop({ token }: { token: string }) {
  const [state, setState] = useState<"ask" | "busy" | "done" | "failed">("ask");

  // Only on a click: mail scanners open every link.
  async function stop() {
    setState("busy");
    try {
      const response = await fetch(`/api/herinnering/stop?token=${encodeURIComponent(token)}`, { method: "POST" });
      setState(response.status === 204 ? "done" : "failed");
    } catch {
      setState("failed");
    }
  }

  if (state === "done") {
    return (
      <Message
        pose="wave"
        title="Gelukt, je krijgt geen herinneringen meer."
        text="Toch weer aanzetten? Dat kan bij Instellingen."
      >
        <Link href="/" className="btn">
          Naar het pad
        </Link>
      </Message>
    );
  }
  if (state === "failed") {
    return (
      <Message pose="oops" title="Dat lukte niet" text="Je herinneringen staan nog aan. Probeer het zo nog eens.">
        <button type="button" className="btn" onClick={() => void stop()}>
          Probeer opnieuw
        </button>
      </Message>
    );
  }
  return (
    <Message pose="idle" title="Geen herinneringen meer?" text="Dan sturen we je geen dagelijkse mail meer.">
      <button type="button" className="btn" disabled={state === "busy"} onClick={() => void stop()}>
        {state === "busy" ? "Bezig…" : "Stop de herinneringen"}
      </button>
      <Link href="/" className="textlink">
        Nee, laat ze aan
      </Link>
    </Message>
  );
}
