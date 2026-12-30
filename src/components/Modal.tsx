import { X, type LucideIcon } from 'lucide-react';
import { useId, useRef, type ReactNode } from 'react';
import { Dialog } from './Dialog';

interface Props {
  title: string;
  Icon: LucideIcon;
  onClose?: () => void;
  children: ReactNode;
}

/** Bouton d'en-tête et la fenêtre qu'il ouvre. */
export function Modal({ title, Icon, onClose, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="flex h-11 items-center gap-2 rounded-lg px-3 text-base text-muted transition-colors hover:bg-raised hover:text-text"
      >
        <Icon aria-hidden size={18} />
        {title}
      </button>
      <Dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={onClose}
        className="max-h-[calc(100dvh-2.5rem)] w-[min(30rem,calc(100vw-2.5rem))] p-5 sm:p-8"
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id={titleId} className="font-display text-2xl font-semibold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Fermer"
            title="Fermer"
            className="-mr-3 grid size-11 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-text"
          >
            <X aria-hidden size={20} />
          </button>
        </div>
        {children}
      </Dialog>
    </>
  );
}
