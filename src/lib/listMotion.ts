const ANIMATION_ID = 'list-motion';
const DURATION_MS = 200;
const EASING = 'cubic-bezier(0.2, 0, 0, 1)';

export type RowPositions = Map<string, DOMRect>;

function visibleRows(): [string, HTMLElement][] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-task-id]'), (row) => [
    row.dataset.taskId ?? '',
    row,
  ]);
}

/** À appeler juste avant un changement de la liste. */
export function captureRows(): RowPositions {
  return new Map(visibleRows().map(([id, row]) => [id, row.getBoundingClientRect()]));
}

/** Fait glisser chaque ligne depuis son ancienne place et apparaître les nouvelles. */
export function animateRows(before: RowPositions) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rows = visibleRows();
  // Une animation en cours fausserait la mesure de la place finale.
  for (const [, row] of rows) {
    row
      .getAnimations()
      .filter((animation) => animation.id === ANIMATION_ID)
      .forEach((animation) => animation.cancel());
  }
  const moves = rows.map(([id, row]) => ({
    row,
    from: before.get(id),
    to: row.getBoundingClientRect(),
  }));
  for (const { row, from, to } of moves) {
    const onScreen = to.height > 0 && to.bottom > 0 && to.top < window.innerHeight;
    if (!onScreen) continue;
    const x = from ? from.left - to.left : 0;
    const y = from ? from.top - to.top : 0;
    if (from && x === 0 && y === 0) continue;
    // Un trajet plus long que l'écran serait illisible : la ligne apparaît sur place.
    const slides = from && Math.abs(y) < window.innerHeight;
    row.animate(
      slides
        ? [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }]
        : [{ opacity: 0 }, { opacity: 1 }],
      { id: ANIMATION_ID, duration: DURATION_MS, easing: EASING },
    );
  }
}
