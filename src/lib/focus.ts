/** What the player wants to use AI for, asked at the start. */
export const FOCUSES = ["mail", "samenvatten", "overzicht", "snappen"] as const;
export type Focus = (typeof FOCUSES)[number];

/** The level where they do exactly that. */
export const FOCUS_LEVEL: Record<Focus, string> = {
  mail: "1.3",
  samenvatten: "1.9",
  overzicht: "1.10",
  snappen: "0.1",
};
