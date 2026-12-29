"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Goes on to the next screen. It appears where the last button was, so for a moment it
 * takes no taps: a double tap would skip what just appeared.
 */
export function NextButton({ className = "", onClick, children }: { className?: string; onClick: () => void; children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <button type="button" className={`btn ${className} ${ready ? "" : "pointer-events-none"}`} onClick={onClick}>
      {children}
    </button>
  );
}
