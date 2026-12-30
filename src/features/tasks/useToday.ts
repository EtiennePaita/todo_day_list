import { useEffect, useState } from 'react';
import { msUntilTomorrow, toDay } from '../../lib/dates';

/** Jour courant, réévalué à minuit et au retour sur l'onglet. */
export function useToday() {
  const [today, setToday] = useState(() => toDay(new Date()));

  useEffect(() => {
    let timer: number;
    const refresh = () => {
      const now = new Date();
      setToday(toDay(now));
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, msUntilTomorrow(now) + 500);
    };
    refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return today;
}
