import type { ImageMode, Match } from '../types/story';
import { getResult } from './results';
import { getPlayingMatches } from './teams';

/** Problemi da segnalare prima di scaricare, uno per riga */
export function getExportWarnings(mode: ImageMode, matches: Match[]): string[] {
  const playing = [...getPlayingMatches(matches, 'maschile'), ...getPlayingMatches(matches, 'femminile')];

  const warnings = playing.flatMap((match) => {
    const problems: string[] = [];
    if (!match.opponent.trim()) problems.push('manca l’avversario');
    if (mode === 'story') {
      if (!match.date.trim()) problems.push('manca la data');
    } else {
      const result = getResult(match);
      if (result === 'missing') problems.push('manca il punteggio, la riga uscirà senza simbolo');
      if (result === 'draw') problems.push('punteggio pari, la riga uscirà senza simbolo');
    }
    return problems.length > 0 ? [`${match.category} ${match.girone}, ${match.ourTeam}: ${problems.join('; ')}`] : [];
  });

  const unassigned = matches.filter((match) => match.teamId === null).length;
  if (unassigned > 0) warnings.push(`Partite da sistemare, fuori dalle immagini: ${unassigned}`);
  return warnings;
}
