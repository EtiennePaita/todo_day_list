import type { ComponentPropsWithRef } from 'react';

/** Habillage commun des fenêtres. Taille et marges sont fixées par l'appelant. */
export function Dialog({ className = '', ...props }: ComponentPropsWithRef<'dialog'>) {
  return (
    <dialog
      closedby="any"
      className={`m-auto overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface text-text backdrop:bg-canvas/80 open:animate-appear ${className}`}
      {...props}
    />
  );
}
