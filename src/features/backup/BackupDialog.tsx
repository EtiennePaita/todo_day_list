import { HardDriveDownload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { Modal } from '../../components/Modal';
import { downloadText } from '../../lib/download';
import { parseData, serializeData, type AppData } from '../../lib/storage';
import { useTasks } from '../tasks/tasksContext';

const buttonClass =
  'inline-flex h-11 cursor-pointer items-center rounded-lg border border-control px-4 font-semibold transition-colors hover:bg-raised';

const countTasks = (count: number) => `${count} tâche${count > 1 ? 's' : ''}`;

export function BackupDialog() {
  const { tasks, categories, today, mergeData, replaceData } = useTasks();
  const [pending, setPending] = useState<AppData | null>(null);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  const known = new Set(tasks.map((task) => task.id));
  const missing = pending?.tasks.filter((task) => !known.has(task.id)).length ?? 0;

  const reset = () => {
    setPending(null);
    setMessage(null);
  };

  const exportTasks = () => {
    downloadText(`taches-${today}.json`, serializeData({ tasks, categories }));
    setMessage({ text: `${countTasks(tasks.length)} dans le fichier exporté.`, isError: false });
  };

  /** Les boutons du choix disparaissent : le focus revient à l'import. */
  const closeChoice = () => {
    setPending(null);
    fileRef.current?.focus();
  };

  const replace = (data: AppData) => {
    replaceData(data);
    closeChoice();
    setMessage({ text: `Import terminé : ${countTasks(data.tasks.length)}.`, isError: false });
  };

  const merge = (data: AppData) => {
    mergeData(data);
    closeChoice();
    setMessage({ text: `Import terminé : ${countTasks(missing)} en plus.`, isError: false });
  };

  const chooseFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    reset();
    const data = await file.text().then(parseData, () => null);
    // Permet de choisir de nouveau le même fichier.
    input.value = '';
    if (!data) {
      setMessage({
        text: 'Ce fichier ne contient pas de tâches lisibles. Choisissez un fichier exporté depuis cette app.',
        isError: true,
      });
    } else if (tasks.length === 0 && categories.length === 0) replace(data);
    else setPending(data);
  };

  return (
    <Modal title="Sauvegarde" Icon={HardDriveDownload} onClose={reset}>
      <p className="mb-6 text-base leading-relaxed text-muted">
        Vos tâches sont enregistrées dans ce navigateur uniquement. Exportez-les pour en garder une
        copie ou les retrouver sur un autre appareil.
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={exportTasks} className={buttonClass}>
          Exporter les tâches
        </button>
        <label
          className={`${buttonClass} has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent`}
        >
          Importer un fichier
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={(event) => void chooseFile(event)}
            className="sr-only"
          />
        </label>
      </div>

      {pending && (
        <div role="group" aria-label="Choix de l’import" className="mt-8 border-t border-line pt-6">
          <p role="alert" className="mb-2 text-base leading-relaxed">
            Le fichier contient {countTasks(pending.tasks.length)},{' '}
            {missing === 0
              ? 'déjà toutes dans votre liste.'
              : `dont ${missing} absente${missing > 1 ? 's' : ''} de votre liste.`}
          </p>
          <p className="mb-4 text-sm leading-relaxed text-muted">
            « Tout remplacer » efface la liste actuelle ({countTasks(tasks.length)}) et ne peut pas
            être annulé.
          </p>
          <div className="flex flex-wrap gap-3">
            {missing > 0 && (
              <button type="button" onClick={() => merge(pending)} className={buttonClass}>
                Ajouter ce qui manque
              </button>
            )}
            <button type="button" onClick={() => replace(pending)} className={buttonClass}>
              Tout remplacer
            </button>
            <button
              type="button"
              onClick={closeChoice}
              className="h-11 rounded-lg px-4 text-muted transition-colors hover:bg-raised hover:text-text"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      <p
        role="status"
        className={`text-base leading-relaxed ${message ? 'mt-6' : ''} ${message?.isError ? 'text-high' : 'text-muted'}`}
      >
        {message?.text}
      </p>
    </Modal>
  );
}
