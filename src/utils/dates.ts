const MONTHS = ['GEN', 'FEB', 'MAR', 'APR', 'MAG', 'GIU', 'LUG', 'AGO', 'SET', 'OTT', 'NOV', 'DIC'];

/** Data breve per il post: "13 DICEMBRE" → "DIC 13". Se non la riconosce la lascia com'è */
export function formatPostDate(date: string): string {
  const text = date.trim().toUpperCase();

  const numeric = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-]\d{2,4})?$/.exec(text);
  const numericMonth = numeric && MONTHS[Number(numeric[2]) - 1];
  if (numeric && numericMonth) return `${numericMonth} ${Number(numeric[1])}`;

  const written = /(\d{1,2}(?:\s*[-/]\s*\d{1,2})?)\s+([A-Z]{3})[A-Z]*/.exec(text);
  if (written && MONTHS.includes(written[2])) return `${written[2]} ${written[1].replace(/\s/g, '')}`;

  return text;
}
