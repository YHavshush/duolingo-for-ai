import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "good" | "bad";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-accent-ink shadow-[0_3px_0_0_rgba(0,0,0,0.18)]",
  secondary: "bg-surface text-ink border border-line shadow-[0_3px_0_0_var(--line)]",
  good: "bg-good text-white shadow-[0_3px_0_0_rgba(0,0,0,0.18)]",
  bad: "bg-bad text-white shadow-[0_3px_0_0_rgba(0,0,0,0.18)]",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={`w-full rounded-2xl px-5 py-4 font-display text-lg font-extrabold tracking-wide transition active:translate-y-[2px] active:shadow-none disabled:opacity-40 disabled:active:translate-y-0 ${variants[variant]} ${className}`}
    />
  );
}

export function ChipButton({
  selected,
  state,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean; state?: "good" | "bad" }) {
  const look =
    state === "good"
      ? "border-good bg-good-soft"
      : state === "bad"
        ? "border-bad bg-bad-soft"
        : selected
          ? "border-accent bg-accent-soft"
          : "border-line bg-surface";
  return (
    <button
      {...props}
      className={`rounded-2xl border-2 px-4 py-3 text-left text-base leading-snug shadow-[0_2px_0_0_var(--line)] transition active:translate-y-[1px] disabled:cursor-default ${look} ${className}`}
    />
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-surface p-5 shadow-sm ${className}`}>{children}</div>;
}
