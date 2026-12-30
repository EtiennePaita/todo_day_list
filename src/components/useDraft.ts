import { useEffect, useEffectEvent, useState } from 'react';

const SAVE_DELAY_MS = 400;

/**
 * Enregistre une saisie sans bouton : après une courte pause, à la sortie du champ et à la
 * fermeture. Le brouillon reste affiché tel quel pendant la frappe, même si la valeur enregistrée
 * est nettoyée (espaces en fin de titre, par exemple).
 */
export function useDraft(saved: string, save: (value: string) => void) {
  const [draft, setDraft] = useState<string | null>(null);

  const persist = useEffectEvent(() => {
    if (draft !== null && draft !== saved) save(draft);
  });

  useEffect(() => {
    if (draft === null) return;
    const timer = window.setTimeout(() => persist(), SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [draft]);

  useEffect(() => {
    const onPageHide = () => persist();
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      persist();
    };
  }, []);

  return {
    value: draft ?? saved,
    change: setDraft,
    commit: () => {
      if (draft !== null && draft !== saved) save(draft);
      setDraft(null);
    },
  };
}
