import { JOOST, person } from "@/lib/scene/draw";
import type { Outcome, Round } from "@/lib/scene/rounds";
import styles from "./scene.module.css";

/**
 * Joost, a colleague who explains what went wrong. Yonathan has not approved this
 * character yet: set to false and the block disappears, nothing else changes.
 */
export const SHOW_COACH: boolean = true;

export function Coach({ round, outcome }: { round: Round; outcome: Outcome }) {
  if (!SHOW_COACH) return null;
  const miss = outcome.rows.find((r) => !r.ok);
  return (
    <div className="quote flex items-center gap-3">
      <svg
        viewBox="142 158 56 56"
        aria-hidden="true"
        className={styles.coach}
        // Fixed drawing, nothing typed by the learner.
        dangerouslySetInnerHTML={{ __html: person(JOOST, miss ? "idle" : "yay") }}
      />
      <p>
        <b className="block">Joost, je collega</b>
        {miss
          ? round.tips[miss.key]
          : "Zelfde robot, betere opdracht. Een echte assistent vraagt soms zelf door, maar reken daar niet op."}
      </p>
    </div>
  );
}
