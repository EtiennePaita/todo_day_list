/** Attend le rendu suivant : l'élément visé peut ne pas encore exister ou avoir changé de liste. */
export function focusSoon(elementId: string) {
  requestAnimationFrame(() => document.getElementById(elementId)?.focus());
}
