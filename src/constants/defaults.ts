import type { Match, StoryConfig } from '../types/story';
import { TEAMS } from './teams';

// ==========================================
// DATI INIZIALI
// ==========================================
export const DEFAULT_CONFIG: StoryConfig = {
  titleNumber: '1°',
  femaleTitleNumber: '1°',
  titleText: 'GIORNATA FITET',
  subtitle: 'M A T C H D A Y',
  globalDate: '',
  globalTime: '15.15',
  clubName: 'ASCA TT',
  website: '@asdascatt',
  theme: 'fitet-light', // 'fitet-light' (Stile Olimpia) | 'asca-dark' (Stile Blu/Verde Fluo ASCA)
  autoSwapAway: false,  // Se attivo, mette l'avversario a sinistra quando in trasferta
  showLogos: true,
  customClubLogo: null,
};

export const OPPONENT_PALETTE = [
  '#1e40af', '#b91c1c', '#6b21a8', '#047857', '#d97706', '#0f172a', '#0284c7', '#be123c'
];

/** Oltre questo numero le card coprirebbero titolo e footer */
export const MAX_MATCHES = 11;

/** Una partita ancora da compilare per ogni squadra fissa */
export const DEFAULT_MATCHES: Match[] = TEAMS.map((team, index) => ({
  id: `squadra-${team.id}`,
  teamId: team.id,
  category: team.category,
  girone: team.girone,
  ourTeam: team.name,
  plays: true,
  venue: 'home',
  locationText: '',
  opponent: '',
  date: '',
  time: '',
  opponentColor: OPPONENT_PALETTE[index % OPPONENT_PALETTE.length],
  ourScore: null,
  theirScore: null,
}));
