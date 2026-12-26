import { plan, TOTALS, dayOf } from "@/lib/plan";
import type { Focus } from "@/lib/focus";
import { focusLabels } from "./labels";
import type { Goal } from "@/lib/sync";
import { MascotSays } from "./MascotSays";

/** After the daily goal: what that pace gets you, and by when. */
export function PlanScreen({ goal, focus, onBack, onStart }: { goal: Goal; focus: Focus | null; onBack: () => void; onStart: () => void }) {
  const days = dayOf(TOTALS.levels, goal);
  const stats = [
    { n: TOTALS.levels, label: "levels", chip: "chip-accent" },
    { n: TOTALS.questions, label: "vragen", chip: "chip-success" },
    { n: TOTALS.levels, label: "opdrachten", chip: "chip-flame" },
  ];
  return (
    <main className="flex min-h-dvh flex-col gap-3 px-5 pt-3 text-center snug:gap-1 short:gap-2">
      {/* As high as on the questions before it; on a low phone the text moves up under it. */}
      <button type="button" aria-label="Terug" className="-ml-[3px] grid h-12 w-11 snug:-mb-2 short:-mb-3 cursor-pointer items-center justify-items-start text-2xl text-ink-muted" onClick={onBack}>
        ←
      </button>
      <div className="rise my-auto flex flex-col gap-3 snug:gap-2 lg:mb-0">
        <div className="bounce snug:hidden">
          <MascotSays layout="column" pose="cheer" line={`${goal} minuten per dag? Top!`} size="h-24 w-24" />
        </div>
        <h1 className="mb-1 text-3xl text-balance short:mb-0 short:text-2xl">
          In <span className="text-accent-ink">{days} dagen</span> kun jij dit
        </h1>
        <ul className="grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <li key={s.label} className={`rounded-2xl px-1 py-2 snug:py-1 ${s.chip}`}>
              <b className="block text-3xl short:text-2xl">{s.n}</b>
              <span className="text-sm font-bold">{s.label}</span>
            </li>
          ))}
        </ul>
        <ol className="card flex flex-col gap-3 text-left snug:gap-2 snug:p-3!">
          {plan(goal, focus).map((step) => (
            <li key={step.day} className="flex items-start gap-3 leading-tight">
              <span className={`chip w-20! text-sm font-bold ${step.own ? "chip-flame" : "chip-accent"}`}>{step.day === 1 ? "Vandaag" : `Dag ${step.day}`}</span>
              <span className="self-center font-bold text-pretty">
                {step.text}
                {step.own && (
                  <small className="mt-1.5 block text-sm font-extrabold text-warm-ink">
                    {step.merged && focus ? (
                      <>
                        Jouw doel: <span className="inline-block">{focusLabels[focus].toLowerCase().replace("mijn", "je")}</span>
                      </>
                    ) : (
                      "Jouw doel"
                    )}
                  </small>
                )}
              </span>
            </li>
          ))}
        </ol>
        <p className="py-2 snug:pb-0 text-sm text-ink-muted">Schatting als je elke dag {goal} minuten oefent.</p>
      </div>
      <div className="dock lg:mb-auto">
        <button type="button" className="btn" onClick={onStart}>
          Start je eerste level
        </button>
      </div>
    </main>
  );
}
