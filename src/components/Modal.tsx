"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The second half of a double tap that closed a sheet would press whatever lies under it, such as a switch. */
function dropSecondTap(first: { x: number; y: number; at: number }) {
  const drop = (e: MouseEvent) => {
    const near = Math.hypot(e.clientX - first.x, e.clientY - first.y) < 24;
    // A mouse counts its clicks; a touch screen may not.
    const second = e.detail > 1 || (e as PointerEvent).pointerType === "touch";
    if (!near || !second || performance.now() - first.at > 700) return;
    e.stopPropagation();
    e.preventDefault();
  };
  window.addEventListener("click", drop, true);
  setTimeout(() => window.removeEventListener("click", drop, true), 700);
}

/** A sheet on the native dialog element (focus stays inside; Escape or a tap beside it closes). `data-first` gets the focus. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const openedAt = useRef(0);
  const lastTap = useRef({ x: 0, y: 0, at: -Infinity });

  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement;
    dialog.showModal();
    openedAt.current = performance.now();
    dialog.querySelector<HTMLElement>("[data-first]")?.focus({ preventScroll: true });
    // showModal focuses the first button, which scrolls a tall sheet past its own start.
    dialog.scrollTop = 0;
    // The page behind it stays where it is.
    const { style } = document.documentElement;
    style.overflow = "hidden";
    return () => {
      style.overflow = "";
      dialog.close();
      dropSecondTap(lastTap.current);
      // The dialog is already off the page here, so the browser does not put the focus back.
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClickCapture={(e) => {
        lastTap.current = { x: e.clientX, y: e.clientY, at: performance.now() };
        // The second tap of a double tap on what opened the sheet must not press what is under it now.
        const second = e.detail > 1 || (e.nativeEvent as PointerEvent).pointerType === "touch";
        if (second && performance.now() - openedAt.current < 350) e.stopPropagation();
      }}
      onClick={(e) => {
        // The same second tap, where a touch screen does not count taps.
        if (performance.now() - openedAt.current < 350) return;
        // A tap on the dimmed page lands on the dialog itself, outside its box.
        const box = ref.current!.getBoundingClientRect();
        const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
        if (e.target === ref.current && !inside) onClose();
      }}
    >
      <div className="flex flex-col gap-3">
        <h2 id="modal-title" className="text-xl select-none">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
