import type { ReactNode } from 'react';

interface Props {
  name: string;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
}

/** Bouton radio présenté comme une étiquette. */
export function ChoiceChip({ name, checked, onSelect, children }: Props) {
  return (
    <label className="flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-lg border border-line px-3 text-base text-muted transition-colors hover:bg-raised has-checked:border-muted has-checked:bg-raised has-checked:text-text has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="sr-only" />
      {children}
    </label>
  );
}
