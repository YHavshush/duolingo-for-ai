import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import { unbroken } from "./ui";

export type Tint = "blue" | "orange" | "green";

const tints: Record<Tint, string> = {
  blue: "bg-accent-soft text-accent-ink",
  orange: "bg-warm-soft text-warm-ink",
  green: "bg-success-soft text-success-ink",
};

/** Short rows in one white block, with a heading above it. */
export function Rows({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      {title && <h2 className="mx-1 mb-2 text-base">{title}</h2>}
      <div className="rows">{children}</div>
    </section>
  );
}

/** One row: a link, a button that opens something, a switch, or plain text. */
export function Row({
  icon,
  tint = "blue",
  label,
  hint,
  value,
  href,
  newTab,
  on,
  onClick,
}: {
  icon: IconName;
  tint?: Tint;
  label: string;
  hint?: string;
  value?: string;
  href?: string;
  newTab?: boolean;
  /** Makes the row a switch. */
  on?: boolean;
  onClick?: () => void;
}) {
  const content = (
    <>
      <span className={`grid h-9 w-9 flex-none place-items-center rounded-sm ${tints[tint]}`}>
        <Icon name={icon} size={21} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-extrabold">{label}</span>
        {hint && <span className="block text-sm text-ink-muted">{unbroken(hint)}</span>}
      </span>
      {value && <span className="text-right text-sm font-bold text-ink-muted">{value}</span>}
      {on !== undefined ? (
        <span className="switch" aria-hidden="true" />
      ) : (
        (href || onClick) && (
          <span className="-ml-2 text-ink-muted">
            <Icon name={newTab ? "out" : "next"} size={18} />
          </span>
        )
      )}
    </>
  );
  if (href) {
    return (
      <Link href={href} className="row" {...(newTab ? { target: "_blank" } : {})}>
        {content}
      </Link>
    );
  }
  if (!onClick) return <div className="row">{content}</div>;
  return (
    <button
      type="button"
      className="row"
      {...(on === undefined ? { "aria-haspopup": "dialog" as const } : { role: "switch", "aria-checked": on })}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
