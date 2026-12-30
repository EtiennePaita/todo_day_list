import { X } from 'lucide-react';
import { useId, type RefObject } from 'react';

interface Props {
  inputRef: RefObject<HTMLInputElement | null>;
  label: string;
  value: string;
  min: string;
  error: string | null;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

export function DateField({ inputRef, label, value, min, error, onChange, onBlur }: Props) {
  const id = useId();

  const clear = () => {
    // Vide aussi une saisie incomplète, que React ne voit pas dans `value`.
    if (inputRef.current) inputRef.current.value = '';
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1">
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <input
          ref={inputRef}
          id={id}
          type="date"
          value={value}
          min={min}
          max="9999-12-31"
          aria-invalid={error !== null}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className="h-11 w-37 rounded-lg border border-control bg-transparent px-3 text-base tabular-nums aria-invalid:border-high"
        />
        {value !== '' && (
          <button
            type="button"
            onClick={clear}
            aria-label="Retirer la date"
            title="Retirer la date"
            className="grid size-11 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-text"
          >
            <X aria-hidden size={18} />
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-high">
          {error}
        </p>
      )}
    </div>
  );
}
