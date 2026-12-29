const icon = { viewBox: "0 0 24 24", width: 22, height: 22, "aria-hidden": true, fill: "none" } as const;
const stroke = { stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const benefits = [
  {
    text: "15 minuten per dag: na ruim een week heb je je maandagoverzicht",
    chip: "chip-accent",
    art: (
      <>
        <circle cx="12" cy="13" r="8" {...stroke} />
        <path d="M12 9v4l3 2M10 2h4" {...stroke} />
      </>
    ),
  },
  {
    text: "Oefenen met situaties uit werk en studie",
    chip: "chip-success",
    art: <path d="M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5" {...stroke} />,
  },
  {
    text: "Tips op de prompts die jij schrijft",
    chip: "chip-flame",
    art: <path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3M18 14v4M16 16h4" {...stroke} />,
  },
];

/** Three short reasons on the start screen, each with its own drawn icon. */
export function BenefitList() {
  return (
    <ul className="card flex w-full flex-col gap-3 p-4 text-left snug:gap-2 snug:p-3">
      {benefits.map((b) => (
        // As high as two lines, also with one: the icons then stand evenly apart.
        <li key={b.text} className="flex min-h-11 items-center gap-3 font-bold leading-tight">
          <span className={`chip ${b.chip}`}>
            <svg {...icon}>{b.art}</svg>
          </span>
          <span className="text-pretty">{b.text}</span>
        </li>
      ))}
    </ul>
  );
}
