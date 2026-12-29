import type { GapPart } from "@/content/types";

export const gapLabels: Record<GapPart, string> = { taak: "Taak", context: "Context", vorm: "Vorm", resultaat: "Wanneer is het goed?" };

/** A label before what it is about. One that is a question needs no colon: "Wanneer is het goed? leeg". */
export const beforeText = (label: string) => (label.endsWith("?") ? label : `${label}:`);
