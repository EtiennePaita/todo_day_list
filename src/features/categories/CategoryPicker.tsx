import { Tag } from 'lucide-react';
import { useEffect, useEffectEvent, useId, useRef } from 'react';
import type { Category } from '../../lib/storage';
import { CategoryChoices } from './CategoryChoices';
import { CategoryLabel } from './CategoryLabel';

interface Props {
  categories: Category[];
  selectedId: string | null;
  open: boolean;
  onSelect: (id: string | null) => void;
  onOpenChange: (open: boolean) => void;
}

export function CategoryPicker({ categories, selectedId, open, onSelect, onOpenChange }: Props) {
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Une catégorie supprimée entre-temps revient à « Aucune ».
  const selected = categories.find((category) => category.id === selectedId);

  const closeAndReturn = () => {
    onOpenChange(false);
    buttonRef.current?.focus();
  };
  const closeFromOutside = useEffectEvent((target: EventTarget | null) => {
    if (target instanceof Node && !rootRef.current?.contains(target)) onOpenChange(false);
  });

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLInputElement>('input:checked')?.focus();
    // Le focus suffit au clavier ; un clic peut viser un endroit qui ne le prend pas.
    const onLeave = (event: Event) => closeFromOutside(event.target);
    document.addEventListener('pointerdown', onLeave);
    document.addEventListener('focusin', onLeave);
    return () => {
      document.removeEventListener('pointerdown', onLeave);
      document.removeEventListener('focusin', onLeave);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="min-w-0 lg:relative">
      <button
        ref={buttonRef}
        type="button"
        title="Catégorie"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => onOpenChange(!open)}
        className="flex h-11 min-w-11 max-w-40 items-center justify-center rounded-lg border border-control px-3 text-base transition-colors hover:bg-raised lg:max-w-52"
      >
        <span className="sr-only">Catégorie :</span>{' '}
        {selected ? (
          <CategoryLabel category={selected} truncate />
        ) : (
          <>
            <Tag aria-hidden size={18} className="shrink-0 text-muted" />
            <span className="sr-only">Aucune</span>
          </>
        )}
      </button>
      {open && (
        // Les touches et clics gérés ici viennent des champs contenus dans le panneau.
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <div
          ref={panelRef}
          id={panelId}
          onKeyDown={(event) => {
            if (event.key !== 'Escape' && event.key !== 'Enter') return;
            // Entrée confirme la catégorie, sans ajouter la tâche.
            event.preventDefault();
            closeAndReturn();
          }}
          onClick={(event) => {
            // Un choix au pointeur ferme le panneau ; les flèches du clavier le laissent ouvert.
            const isRadio =
              event.target instanceof HTMLInputElement && event.target.type === 'radio';
            if (isRadio && event.detail > 0) closeAndReturn();
          }}
          className="absolute inset-x-5 bottom-full z-20 mb-3 max-h-[50dvh] animate-appear overflow-y-auto rounded-xl border border-control bg-surface p-6 lg:inset-x-auto lg:top-full lg:right-0 lg:bottom-auto lg:mt-5 lg:mb-0 lg:w-md lg:p-8"
        >
          <fieldset className="min-w-0">
            <legend className="mb-4 text-sm text-muted">Catégorie</legend>
            <CategoryChoices
              categories={categories}
              selectedId={selected?.id ?? null}
              onSelect={onSelect}
            />
          </fieldset>
        </div>
      )}
    </div>
  );
}
