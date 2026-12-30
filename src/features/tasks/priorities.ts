import { ArrowDown, ArrowUp, type LucideIcon } from 'lucide-react';
import type { Priority } from '../../lib/storage';

interface PriorityStyle {
  value: Priority;
  label: string;
  /** Absent pour la priorité normale, qui n'a pas de repère. */
  marker?: { Icon: LucideIcon; className: string };
}

export const PRIORITIES: PriorityStyle[] = [
  { value: 'high', label: 'Haute', marker: { Icon: ArrowUp, className: 'text-high' } },
  { value: 'normal', label: 'Normale' },
  { value: 'low', label: 'Basse', marker: { Icon: ArrowDown, className: 'text-low' } },
];
