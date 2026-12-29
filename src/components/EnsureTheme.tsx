"use client";

import { useLayoutEffect } from "react";
import { themeScript } from "@/lib/prefs-script";

/** For pages that React renders in the browser (a notFound() during rendering): the theme script in <head> did not run there. */
export function EnsureTheme() {
  useLayoutEffect(() => {
    if (document.documentElement.dataset.theme) return;
    const script = document.createElement("script");
    script.textContent = themeScript;
    document.head.appendChild(script);
  }, []);
  return null;
}
