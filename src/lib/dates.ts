import { addDays, format, isValid, parseISO, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale/fr';

/** Jour local au format YYYY-MM-DD. Deux jours se comparent directement comme des chaînes. */
export type Day = string;

export function toDay(date: Date): Day {
  return format(date, 'yyyy-MM-dd');
}

export function isDay(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value));
}

export function shiftDay(day: Day, amount: number): Day {
  return toDay(addDays(parseISO(day), amount));
}

export function msUntilTomorrow(now: Date): number {
  return startOfDay(addDays(now, 1)).getTime() - now.getTime();
}

function isSameYear(day: Day, today: Day) {
  return day.slice(0, 4) === today.slice(0, 4);
}

/** « 28 déc. », avec l'année si elle diffère de l'année en cours. */
export function formatShortDay(day: Day, today: Day): string {
  return format(parseISO(day), isSameYear(day, today) ? 'd MMM' : 'd MMM yyyy', { locale: fr });
}

/** « mercredi 30 décembre » */
export function formatLongDay(day: Day): string {
  return format(parseISO(day), 'EEEE d MMMM', { locale: fr });
}

/** Libellé d'un groupe de la liste datée. */
export function describeDay(day: Day, today: Day): { title: string; detail: string } {
  if (day === today)
    return { title: 'Aujourd’hui', detail: format(parseISO(day), 'EEEE d', { locale: fr }) };
  if (day === shiftDay(today, 1))
    return { title: 'Demain', detail: format(parseISO(day), 'EEEE d', { locale: fr }) };
  return {
    title: format(parseISO(day), 'd MMM', { locale: fr }),
    detail: format(parseISO(day), isSameYear(day, today) ? 'EEEE' : "EEEE',' yyyy", { locale: fr }),
  };
}
