import { useId } from 'react';
import { TITLE_MAX_LENGTH } from '../lib/storage';
import { useDraft } from './useDraft';

interface Props {
  label: string;
  value: string;
  onSave: (value: string) => void;
  className?: string;
}

/** Titre modifiable sur place, enregistré automatiquement. */
export function TitleField({ label, value: saved, onSave, className = '' }: Props) {
  const id = useId();
  const { value, change, commit } = useDraft(saved, onSave);
  const isEmpty = value.trim() === '';

  return (
    <div className="min-w-0 flex-1">
      <textarea
        aria-label={label}
        value={value}
        maxLength={TITLE_MAX_LENGTH}
        // Repli pour les navigateurs qui n'ajustent pas la hauteur au contenu.
        rows={Math.ceil(value.length / 40) || 1}
        autoComplete="off"
        enterKeyHint="done"
        aria-invalid={isEmpty}
        aria-describedby={isEmpty ? `${id}-error` : undefined}
        onChange={(event) => change(event.target.value.replace(/\n+/g, ' '))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
          event.preventDefault();
          commit();
        }}
        className={`block field-sizing-content min-h-11 w-full resize-none rounded-lg border border-transparent bg-transparent px-2 transition-colors hover:border-control focus:border-control aria-invalid:border-high ${className}`}
      />
      {isEmpty && (
        <p id={`${id}-error`} className="px-2 py-1 text-sm text-high">
          Écrivez un titre, sinon l’ancien sera conservé.
        </p>
      )}
    </div>
  );
}
