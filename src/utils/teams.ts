import { LOCATION_AWAY, LOCATION_HOME, LOCATION_NEUTRAL } from '../constants/labels';
import { TEAMS, type Section, type Team } from '../constants/teams';
import type { Match, Venue } from '../types/story';

const VENUE_LABELS: Record<Venue, string> = {
  home: LOCATION_HOME,
  away: LOCATION_AWAY,
  neutral: LOCATION_NEUTRAL,
};

export const getTeam = (id: unknown): Team | undefined => TEAMS.find((team) => team.id === id);

/** Partite di una sezione che vanno nelle immagini, nell'ordine della tabella squadre */
export const getPlayingMatches = (matches: Match[], section: Section): Match[] =>
  TEAMS.filter((team) => team.section === section).flatMap((team) =>
    matches.filter((match) => match.teamId === team.id && match.plays)
  );

/** Iniziali della squadra (max 2 lettere), es. "PSG LIMITO" → "PL" */
export const getInitials = (name: string | undefined): string =>
  (name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase() || 'TT';

/**
 * Decide quale squadra va a sinistra e quale a destra.
 * Con `autoSwapAway` attivo, in trasferta l'avversario va a sinistra.
 */
export const getTeamSides = (match: Match, autoSwapAway: boolean) => {
  const team1IsOur = autoSwapAway ? match.venue !== 'away' : true;
  return {
    team1IsOur,
    leftTeam: team1IsOur ? match.ourTeam : match.opponent,
    rightTeam: team1IsOur ? match.opponent : match.ourTeam,
  };
};

/** Testo da mostrare accanto al pin */
export const getLocationLabel = (match: Match): string => match.locationText || VENUE_LABELS[match.venue];

/** True se la partita ha un orario impostato */
export const hasMatchTime = (match: Match): boolean =>
  Boolean(match.time && match.time.trim().length > 0);

/** True se la partita si può eliminare: a ogni squadra ne resta sempre almeno una */
export const canRemoveMatch = (matches: Match[], { id, teamId }: Match): boolean =>
  teamId === null || matches.some((match) => match.teamId === teamId && match.id !== id);

/** Assegna a una squadra una partita da sistemare, al posto dell'eventuale partita ancora vuota di quella squadra */
export const assignMatchToTeam = (matches: Match[], id: string, team: Team): Match[] => {
  const isEmptySlot = (match: Match) =>
    match.teamId === team.id && !match.opponent && match.ourScore === null && match.theirScore === null;
  return matches
    .filter((match) => match.id === id || !isEmptySlot(match))
    .map((match) =>
      match.id === id
        ? { ...match, teamId: team.id, category: team.category, girone: team.girone, ourTeam: team.name }
        : match
    );
};
