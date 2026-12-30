import { ExternalLink } from 'lucide-react';
import { useDraft } from '../../components/useDraft';
import { extractLinks } from '../../lib/links';
import { NOTE_MAX_LENGTH, type Task } from '../../lib/storage';
import { useTasks } from './tasksContext';

export function TaskNoteField({ task }: { task: Task }) {
  const { updateTask } = useTasks();
  const { value, change, commit } = useDraft(task.note, (note) => updateTask(task.id, { note }));
  const links = extractLinks(value);

  return (
    <div>
      <label htmlFor="task-note" className="mb-2 block text-sm text-muted">
        Note
      </label>
      <textarea
        id="task-note"
        value={value}
        maxLength={NOTE_MAX_LENGTH}
        rows={4}
        placeholder="Texte libre ou lien"
        onChange={(event) => change(event.target.value)}
        onBlur={commit}
        className="block field-sizing-content min-h-28 w-full resize-y rounded-lg border border-control bg-transparent px-3 py-2.5 text-base leading-relaxed wrap-anywhere placeholder:text-muted"
      />
      {links.length > 0 && (
        <ul aria-label="Liens de la note" className="mt-2">
          {links.map((link) => (
            <li key={link}>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="-mx-2 flex min-h-11 w-fit max-w-full items-center gap-2 rounded-lg px-2 text-base underline decoration-control underline-offset-4 transition-colors hover:bg-raised"
              >
                <ExternalLink aria-hidden size={16} className="shrink-0 text-muted" />
                <span className="truncate">{link}</span>
                <span className="sr-only">(nouvel onglet)</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
