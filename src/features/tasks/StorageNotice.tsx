import { TriangleAlert } from 'lucide-react';
import { useTasks } from './tasksContext';

export function StorageNotice() {
  const { loadStatus, saveFailed } = useTasks();

  let message: string | null = null;
  if (loadStatus === 'blocked') {
    message =
      'Le stockage du navigateur est plein ou bloqué : rien ne sera enregistré. Autorisez-le ou libérez de l’espace, puis rechargez la page.';
  } else if (saveFailed) {
    message =
      'Vos dernières modifications ne sont pas enregistrées, car le stockage du navigateur est plein ou bloqué. Gardez cet onglet ouvert et exportez vos tâches depuis « Sauvegarde », puis libérez de l’espace.';
  } else if (loadStatus === 'reset') {
    message =
      'Les tâches enregistrées étaient illisibles. Une copie est conservée dans ce navigateur et la liste repart de zéro.';
  }
  if (!message) return null;

  return (
    <p role="alert" className="mb-8 flex max-w-[70ch] gap-3 text-base leading-relaxed text-high">
      <TriangleAlert aria-hidden size={20} className="mt-0.5 shrink-0" />
      {message}
    </p>
  );
}
