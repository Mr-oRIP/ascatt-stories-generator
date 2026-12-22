/** Larghezza di un testo a una data dimensione del carattere */
export type MeasureText = (text: string, size: number) => number;

export interface FittedText {
  lines: string[];
  size: number;
}

/** Va a capo una volta sola, nello spazio che rende le due righe più simili. Un trattino resta sulla prima riga */
const splitInTwo = (text: string, width: (part: string) => number): string[] => {
  const words = text.split(' ');
  let best = [text];
  for (let index = 1; index < words.length; index += 1) {
    if (/^[-–]$/.test(words[index])) continue;
    const lines = [words.slice(0, index).join(' '), words.slice(index).join(' ')];
    if (Math.max(...lines.map(width)) < Math.max(...best.map(width))) best = lines;
  }
  return best;
};

/**
 * Adatta un testo a `maxWidth`: una riga se entra, altrimenti due, riducendo il carattere
 * fino a `minSize` solo se anche le due righe non bastano.
 */
export function fitText(text: string, maxWidth: number, maxSize: number, minSize: number, measure: MeasureText): FittedText {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (measure(clean, maxSize) <= maxWidth) return { lines: [clean], size: maxSize };

  let size = maxSize;
  let lines = splitInTwo(clean, (part) => measure(part, size));
  while (size > minSize && lines.some((line) => measure(line, size) > maxWidth)) {
    size -= 1;
    lines = splitInTwo(clean, (part) => measure(part, size));
  }
  return { lines, size };
}
