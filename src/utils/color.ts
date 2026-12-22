/** Luminanza relativa (WCAG) di un colore "#rrggbb" */
const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Sotto questo contrasto le scritte bianche su un colore non si leggono */
const MIN_WHITE_CONTRAST = 2.2;

/** True se su questo colore servono scritte scure. Un colore non valido è trattato come scuro */
export const needsDarkText = (hex: string): boolean =>
  /^#[0-9a-f]{6}$/i.test(hex) && 1.05 / (luminance(hex) + 0.05) < MIN_WHITE_CONTRAST;
