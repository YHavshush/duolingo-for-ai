import type { KeepIconName } from "@/content/types";

/** Small line drawings for the cards you keep. */
const art: Record<KeepIconName, string> = {
  alert: "M12 3l10 18H2zM12 10v5M12 18v.01",
  bolt: "M13 2L5 14h6l-1 8 9-13h-7z",
  chat: "M4 4h16v12H11l-5 4v-4H4z",
  check: "M4 12.5l5.5 5.5L20 6.5",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3",
  doc: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  eye: "M2 12c5-9 15-9 20 0-5 9-15 9-20 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  folder: "M3 6h6l2 3h10v11H3z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  list: "M9 6h11M9 12h11M9 18h11M4 6v.01M4 12v.01M4 18v.01",
  lock: "M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3",
  motor: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  pencil: "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4",
  person: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-5 4-7 8-7s7 2 8 7",
  phone: "M7 2h10v20H7zM11 18.500h2",
  plus: "M12 4v16M4 12h16",
  question: "M8 9a4 4 0 1 1 5.5 3.700c-1 .5-1.5 1.2-1.5 2.300M12 19v.01",
  refresh: "M4 12a8 8 0 1 0 3-6.200M4 4v4h4",
  ruler: "M2 8h20v8H2zM6 8v4M10 8v4M14 8v4M18 8v4",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.500L21 21",
  send: "M3 11L21 3l-8 18-2-8z",
  shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4",
  star: "M12 3l2.7 6 6.3.6-4.8 4.3 1.5 6.300L12 16.9 6.3 20.200l1.5-6.300L3 9.6 9.3 9z",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  work: "M3 8h18v12H3zM9 8V5h6v3M3 13h18",
};

export function KeepIcon({ name, className }: { name: KeepIconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={art[name]} />
    </svg>
  );
}
