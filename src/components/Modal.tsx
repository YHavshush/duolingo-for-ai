"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A bottom sheet on the native dialog element (focus stays inside, Escape closes). */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    // The page behind it stays where it is.
    const { style } = document.documentElement;
    style.overflow = "hidden";
    return () => {
      style.overflow = "";
      dialog.close();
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
      onClick={(e) => {
        // A tap beside the sheet lands on the dialog itself, outside its box.
        if (e.target === ref.current && e.clientY < ref.current.getBoundingClientRect().top) onClose();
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
