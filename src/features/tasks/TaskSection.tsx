import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Task } from '../../lib/storage';
import { focusSoon } from '../../lib/focus';
import { TaskRow } from './TaskRow';

interface Props {
  id: string;
  title: string;
  /** Tâches à faire, dans l'ordre affiché. */
  active: Task[];
  done: Task[];
  emptyText: string;
  onOpen: (id: string) => void;
  children: (onLeave: (id: string) => void) => ReactNode;
}

export function TaskSection({ id, title, active, done, emptyText, onOpen, children }: Props) {
  const headingId = `${id}-heading`;

  const moveFocus = (group: Task[]) => (taskId: string) => {
    const index = group.findIndex((task) => task.id === taskId);
    const neighbour = group[index + 1] ?? group[index - 1];
    focusSoon(neighbour ? `task-check-${neighbour.id}` : headingId);
  };

  return (
    <section aria-labelledby={headingId} className="min-w-0">
      <h2
        id={headingId}
        tabIndex={-1}
        className="mb-4 font-display text-2xl font-semibold tracking-tight outline-none"
      >
        {title}
      </h2>
      {active.length > 0 ? (
        children(moveFocus(active))
      ) : (
        <p className="max-w-[40ch] py-3 text-base leading-relaxed text-muted">
          {done.length > 0 ? 'Toutes les tâches de cette liste sont terminées.' : emptyText}
        </p>
      )}
      {done.length > 0 && (
        <details open className="group mt-8">
          <summary className="flex min-h-11 w-fit list-none items-center gap-2 rounded-lg pr-3 text-base text-muted transition-colors hover:text-text [&::-webkit-details-marker]:hidden">
            <ChevronDown
              aria-hidden
              size={18}
              className="-rotate-90 transition-transform group-open:rotate-0"
            />
            Terminées
          </summary>
          <ul className="divide-y divide-line">
            {done.map((task) => (
              <TaskRow key={task.id} task={task} onLeave={moveFocus(done)} onOpen={onOpen} />
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
