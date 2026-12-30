import { Check } from 'lucide-react';

interface Props {
  id?: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}

export function Checkbox({ id, label, checked, onChange }: Props) {
  return (
    <label className="relative -ml-2.5 grid size-11 shrink-0 cursor-pointer place-items-center">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        aria-label={label}
        onChange={onChange}
        className="peer size-6 cursor-pointer appearance-none rounded-lg border-2 border-control transition-colors checked:border-raised checked:bg-raised hover:border-muted"
      />
      <Check
        aria-hidden
        size={16}
        strokeWidth={3}
        className="pointer-events-none absolute scale-50 text-muted opacity-0 transition duration-150 peer-checked:scale-100 peer-checked:opacity-100"
      />
    </label>
  );
}
