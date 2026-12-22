import type { Match, StoryConfig } from '../types/story';
import { FEMALE_TEAM_ID } from '../constants/teams';
import { getPlayingMatches } from './teams';

/** Giornata successiva: "6°" → "7°", "3° - 4°" → "5° - 6°". Senza numeri il testo resta com'è */
export const nextMatchday = (current: string): string => {
  const numbers = (current.match(/\d+/g) ?? []).map(Number);
  if (numbers.length === 0) return current;
  const step = Math.max(...numbers) - Math.min(...numbers) + 1;
  return current.replace(/\d+/g, (value) => String(Number(value) + step));
};

export interface RoundState {
  config: StoryConfig;
  matches: Match[];
}

/**
 * Prepara la giornata successiva: svuota avversari, date, orari e punteggi, tiene squadre,
 * luogo e impostazioni. Le squadre maschili tornano tutte in gioco con una partita sola.
 * Il femminile avanza solo se ha giocato. Le partite da sistemare non si toccano.
 */
export function startNewRound({ config, matches }: RoundState): RoundState {
  const femalePlayed = getPlayingMatches(matches, 'femminile').length > 0;

  const isExtraMale = (match: Match, index: number) =>
    match.teamId !== FEMALE_TEAM_ID && matches.findIndex((other) => other.teamId === match.teamId) !== index;

  return {
    config: {
      ...config,
      titleNumber: nextMatchday(config.titleNumber),
      femaleTitleNumber: femalePlayed ? nextMatchday(config.femaleTitleNumber) : config.femaleTitleNumber,
      globalDate: '',
    },
    matches: matches
      .filter((match, index) => match.teamId === null || !isExtraMale(match, index))
      .map((match) =>
        match.teamId === null
          ? match
          : {
              ...match,
              plays: match.teamId === FEMALE_TEAM_ID ? match.plays : true,
              locationText: '',
              opponent: '',
              date: '',
              time: '',
              ourScore: null,
              theirScore: null,
            }
      ),
  };
}
