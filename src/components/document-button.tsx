"use client";

import { useId, useRef, type ReactNode } from "react";

export function DocumentButton({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  // Le dialogue modal natif gère la touche Échap et le focus. L’identifiant associe son titre à la fenêtre.
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        className="doc-link cursor-pointer border-0 bg-transparent text-[inherit]"
        aria-label={`Consulter ${title}`}
        onClick={() => dialog.current?.showModal()}
      >
        Consulter <i className="fas fa-arrow-right" aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="fixed inset-0 m-auto max-h-[85vh] w-[min(600px,calc(100%-2rem))] overflow-auto rounded-[20px] border-0 p-6 text-left text-resis-ink shadow-2xl backdrop:bg-black/70"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="relative space-y-3">
          <form method="dialog" className="absolute top-0 right-0">
            <button
              className="cursor-pointer border-0 bg-transparent px-2 text-2xl text-resis-navy"
              aria-label="Fermer"
            >
              ×
            </button>
          </form>
          <h2 id={titleId} className="pr-8 text-resis-blue">
            {title}
          </h2>
          {children}
        </div>
      </dialog>
    </>
  );
}
