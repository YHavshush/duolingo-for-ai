import { brand } from "@/config/brand";

/** Where a shared link was placed. It goes in the link as ?via=…, and into "start_viewed". */
export const SOURCES = ["gedeeld", "whatsapp", "linkedin", "werkgever"] as const;
export type Source = (typeof SOURCES)[number];

/** The source in the address, or undefined when there is none or it is not one of ours. */
export function sourceOf(search: string): Source | undefined {
  const via = new URLSearchParams(search).get("via");
  return SOURCES.find((s) => s === via);
}

/** The same link for everybody: it says that it was shared, not by whom. */
export const shareLink = (origin: string) => `${origin}/?via=gedeeld`;

export const shareText = `Ik oefen met AI in ${brand.name}, een paar minuten per dag. Hier kun je beginnen:`;

export type ShareWay = "sheet" | "copy";
export type ShareResult = ShareWay | "cancelled" | "failed";

/** Opens the share sheet of the phone or laptop; without one, copies the text with the link. */
export async function shareApp(origin: string): Promise<ShareResult> {
  const url = shareLink(origin);
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ text: shareText, url });
      return "sheet";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
      // The sheet did not open: copy instead.
    }
  }
  try {
    await navigator.clipboard.writeText(`${shareText} ${url}`);
    return "copy";
  } catch {
    return "failed";
  }
}

/** A link into the app that keeps the source the visitor arrived with; anything else is dropped. */
export function withSource(link: string, search: string): string {
  const via = sourceOf(search);
  return via ? `${link}${link.includes("?") ? "&" : "?"}via=${via}` : link;
}
