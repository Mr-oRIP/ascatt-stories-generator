import { DEFAULT_CONFIG, DEFAULT_MATCHES } from '../constants/defaults';
import { MATCHES_BACKUP_KEY, STORAGE_KEYS } from '../constants/storage';
import type { TeamId } from '../constants/teams';
import type { Match, StoryConfig, Venue } from '../types/story';
import { createMatchId } from './ids';
import { assignTeams, readLegacyVenue } from './migration';
import { getTeam } from './teams';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const asString = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback);

const readJson = (key: string): unknown => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const writeJson = (key: string, value: unknown): boolean => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

/** Carica le impostazioni. Chi non aveva ancora la giornata del femminile parte da quella già scritta */
export const loadConfig = (): StoryConfig => {
  const saved = readJson(STORAGE_KEYS.config);
  if (!isRecord(saved)) return DEFAULT_CONFIG;
  const titleNumber = asString(saved.titleNumber, DEFAULT_CONFIG.titleNumber);
  return { ...DEFAULT_CONFIG, femaleTitleNumber: titleNumber, ...saved };
};

const VENUES: readonly unknown[] = ['home', 'away', 'neutral'] satisfies Venue[];

const asScore = (value: unknown): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null;

const normalizeMatch = (saved: Record<string, unknown>, teamId: TeamId | null): Match => {
  const team = getTeam(teamId);
  const place = VENUES.includes(saved.venue)
    ? { venue: saved.venue as Venue, locationText: asString(saved.locationText) }
    : readLegacyVenue(saved.isHome !== false, asString(saved.locationText));

  return {
    id: asString(saved.id) || createMatchId(),
    teamId: team?.id ?? null,
    category: team?.category ?? asString(saved.category),
    girone: team?.girone ?? asString(saved.girone),
    ourTeam: team?.name ?? asString(saved.ourTeam),
    plays: saved.plays !== false,
    ...place,
    opponent: asString(saved.opponent),
    date: asString(saved.date),
    time: asString(saved.time),
    opponentColor: asString(saved.opponentColor, '#1e40af'),
    ourScore: asScore(saved.ourScore),
    theirScore: asScore(saved.theirScore),
  };
};

/** Le squadre che non erano tra le partite salvate si aggiungono come "non gioca", per non cambiare le immagini */
const addMissingTeams = (matches: Match[]): Match[] => [
  ...matches,
  ...DEFAULT_MATCHES.filter(({ teamId }) => !matches.some((match) => match.teamId === teamId)).map((match) => ({
    ...match,
    plays: false,
  })),
];

/** Mette da parte i dati originali prima di convertirli. Una copia già presente non viene sovrascritta */
const backupLegacyMatches = (saved: unknown): void => {
  if (readJson(MATCHES_BACKUP_KEY) === null) writeJson(MATCHES_BACKUP_KEY, saved);
};

/**
 * Carica le partite salvate, scartando quelle illeggibili, e converte quelle di prima
 * delle squadre fisse. Senza dati validi usa i default.
 */
export const loadMatches = (): Match[] => {
  const saved = readJson(STORAGE_KEYS.matches);
  const records = Array.isArray(saved) ? saved.filter(isRecord) : [];
  if (records.length === 0) return DEFAULT_MATCHES;

  const legacy = records.filter((record) => !('teamId' in record));
  if (legacy.length > 0) backupLegacyMatches(saved);
  const legacyTeams = assignTeams(
    legacy.map((record) => ({
      category: asString(record.category),
      girone: asString(record.girone),
      ourTeam: asString(record.ourTeam),
    }))
  );

  return addMissingTeams(
    records.map((record) => {
      const legacyIndex = legacy.indexOf(record);
      const teamId = legacyIndex >= 0 ? legacyTeams[legacyIndex] : (getTeam(record.teamId)?.id ?? null);
      return normalizeMatch(record, teamId);
    })
  );
};

/** Restituisce false se il browser ha rifiutato il salvataggio */
export const saveConfig = (config: StoryConfig): boolean => writeJson(STORAGE_KEYS.config, config);

/** Restituisce false se il browser ha rifiutato il salvataggio */
export const saveMatches = (matches: Match[]): boolean => writeJson(STORAGE_KEYS.matches, matches);
