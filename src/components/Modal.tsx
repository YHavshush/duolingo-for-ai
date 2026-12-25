"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A sheet on the native dialog element (focus stays inside; Escape or a tap beside it closes). `data-first` gets the focus. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const openedAt = useRef(0);

  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement;
    dialog.showModal();
    openedAt.current = performance.now();
    dialog.querySelector<HTMLElement>("[data-first]")?.focus();
    return () => {
      dialog.close();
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
        // The second tap of a double tap on what opened the sheet must not press what is under it now.
        if (e.detail > 1 && performance.now() - openedAt.current < 350) e.stopPropagation();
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
        <h2 id="modal-title" className="text-xl">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
