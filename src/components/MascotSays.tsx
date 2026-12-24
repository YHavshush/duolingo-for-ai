import { Mascot, type Pose } from "./Mascot";

/**
 * The robot with one short line in a speech bubble.
 * `row`: robot left, bubble right. `column`: bubble above a large robot.
 */
export function MascotSays({
  pose,
  line,
  layout = "row",
  size,
  as: Bubble = "p",
  className = "",
}: {
  pose: Pose;
  line: string;
  layout?: "row" | "column";
  /** Tailwind size classes for the robot. */
  size?: string;
  /** Use a heading when the line is also the heading. */
  as?: "p" | "h1" | "h2";
  className?: string;
}) {
  const column = layout === "column";
  return (
    <div className={`flex items-center ${column ? "flex-col gap-3" : "gap-3"} ${className}`}>
      {column && (
        <Bubble key={line} className="bubble bubble-down">
          {line}
        </Bubble>
      )}
      <Mascot pose={pose} decorative className={`flex-none ${size ?? (column ? "h-48 w-48" : "h-20 w-20")}`} />
      {!column && (
        <Bubble key={line} className="bubble bubble-left">
          {line}
        </Bubble>
      )}
    </div>
  );
}
