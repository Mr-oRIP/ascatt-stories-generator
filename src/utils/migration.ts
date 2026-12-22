import { LOCATION_AWAY, LOCATION_HOME, LOCATION_NEUTRAL } from '../constants/labels';
import { FEMALE_TEAM_ID, TEAMS, type TeamId } from '../constants/teams';
import type { Venue } from '../types/story';

/** Dati di una partita salvata prima delle squadre fisse */
export interface LegacyMatch {
  category: string;
  girone: string;
  ourTeam: string;
}

/** Girone assegnato in automatico alle nuove partite dalla vecchia versione: non dice quale squadra gioca */
const LEGACY_DEFAULT_GIRONE = 'MII';

const normalize = (text: string): string => text.toUpperCase().replace(/[^A-Z0-9]/g, '');
const normalizeGirone = (text: string): string => normalize(text).replace(/^GIR(ONE)?/, '');

/**
 * Abbina le partite salvate alle squadre fisse: prima per categoria e girone, poi per
 * categoria e nome se il caso è unico. Quelle dubbie restano `null`, da assegnare a mano.
 */
export function assignTeams(matches: LegacyMatch[]): Array<TeamId | null> {
  const assigned = matches.map(({ category, girone, ourTeam }): TeamId | null => {
    if (/FEMM|ROSA/.test(`${category} ${ourTeam}`.toUpperCase())) return FEMALE_TEAM_ID;
    const team = TEAMS.find(
      (item) =>
        normalize(item.category) === normalize(category) && normalizeGirone(item.girone) === normalizeGirone(girone)
    );
    return team?.id ?? null;
  });

  for (const team of TEAMS) {
    if (assigned.includes(team.id)) continue;
    const candidates = matches.flatMap((match, index) =>
      assigned[index] === null &&
      normalizeGirone(match.girone) !== LEGACY_DEFAULT_GIRONE &&
      normalize(match.category) === normalize(team.category) &&
      normalize(match.ourTeam) === normalize(team.name)
        ? [index]
        : []
    );
    if (candidates.length === 1) assigned[candidates[0]] = team.id;
  }

  return assigned;
}

/** Ricava il luogo dai vecchi campi, tenendo solo le diciture personalizzate */
export function readLegacyVenue(isHome: boolean, savedText: string): { venue: Venue; locationText: string } {
  const text = savedText.trim().toUpperCase();
  if (text === LOCATION_NEUTRAL) return { venue: 'neutral', locationText: '' };

  const standard = isHome ? [LOCATION_HOME, 'CASA'] : [LOCATION_AWAY, 'TRASFERTA'];
  return { venue: isHome ? 'home' : 'away', locationText: standard.includes(text) ? '' : savedText };
}
