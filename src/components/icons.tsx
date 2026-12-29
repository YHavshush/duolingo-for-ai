/** Line icons for rows and headers. They take the text colour. */
const shapes = {
  back: <path d="M15 5l-7 7 7 7" />,
  next: <path d="M9 5l7 7-7 7" />,
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.5" />
    </>
  ),
  bag: <path d="M6.5 8h11a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3ZM9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />,
  cap: <path d="M2 9l10-5 10 5-10 5ZM6 11.500V17q6 4 12 0v-5.500" />,
  bell: <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15ZM10 21h4" />,
  moon: <path d="M19 14.5A8 8 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" />,
  sound: <path d="M4 10v4h4l5 4V6L8 10ZM16.5 9q2 3 0 6" />,
  spark: <path d="M12 3c1.5 6 3 7.5 9 9-6 1.5-7.5 3-9 9-1.5-6-3-7.5-9-9 6-1.5 7.5-3 9-9Z" />,
  chart: <path d="M5 20v-7M12 20V5M19 20v-10" />,
  shield: <path d="M12 3l7.5 3v5.500c0 4.5-3 7.5-7.5 9.5-4.5-2-7.5-5-7.5-9.500V6Z" />,
  out: <path d="M7 17 17 7M9 7h8v8" />,
  chat: <path d="M5 5h14q2 0 2 2v8q0 2-2 2h-8l-5 4v-4h-1q-2 0-2-2V7q0-2 2-2Z" />,
  up: <path d="M4 18l6-6 4 4 7-9M15 7h6v6" />,
  look: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21M8 10.5l2 2 3-4" />
    </>
  ),
  fork: <path d="M12 21v-7M12 14L5 7M12 14l7-7M5 12V6h6M19 12V6h-6" />,
  heart: <path d="M12 20S4 15 4 9a4.3 4.3 0 0 1 8-2 4.3 4.3 0 0 1 8 2c0 6-8 11-8 11Z" />,
  cards: <path d="M9 3.5h9.500v13H9ZM5 7.500v13h9.500" />,
  star: <path d="M12 3.5l2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8Z" />,
  cup: <path d="M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4.5a3.5 3.5 0 0 0 3.8 4M16 6h3.5a3.5 3.5 0 0 1-3.8 4M12 13v5M8 20h8" />,
} as const;

export type IconName = keyof typeof shapes | "gear";

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="flex-none"
      aria-hidden="true"
    >
      {name === "gear" ? (
        <>
          {[0, 45, 90, 135].map((turn) => (
            <path key={turn} d="M12 3v18" strokeWidth="4.4" transform={`rotate(${turn} 12 12)`} strokeDasharray="3.6 10.8" />
          ))}
          <circle cx="12" cy="12" r="5.6" strokeWidth="4.4" />
        </>
      ) : (
        shapes[name]
      )}
    </svg>
  );
}

/** Drawn, not the "▶" character: a phone may show that as an emoji, and each font sets it at another height. */
export function PlayIcon({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 6v12l10.5-6Z" />
    </svg>
  );
}
