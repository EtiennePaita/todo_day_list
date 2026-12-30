/** Adresses http et https d'un texte, sans doublon ni ponctuation finale. */
export function extractLinks(text: string): string[] {
  const candidates = text.match(/https?:\/\/[^\s<>"«»]+/gi) ?? [];
  const links = candidates.map(trimPunctuation).filter((link) => URL.canParse(link));
  return [...new Set(links)];
}

function trimPunctuation(link: string): string {
  let end = link.replace(/[.,;:!?'’…]+$/, '');
  // Une parenthèse fermante n'appartient à l'adresse que si elle y a été ouverte.
  while (end.endsWith(')') && end.split('(').length < end.split(')').length) {
    end = end.slice(0, -1).replace(/[.,;:!?'’…]+$/, '');
  }
  return end;
}
