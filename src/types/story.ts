import type { TeamId } from '../constants/teams';

/** Tema grafico della storia */
export type Theme = 'fitet-light' | 'asca-dark'; // 'fitet-light' (Stile Olimpia) | 'asca-dark' (Stile Blu/Verde Fluo ASCA)

/** Immagini da creare: storie prima delle partite, post con i risultati */
export type ImageMode = 'story' | 'post';

/** Dove si gioca: in casa, in trasferta o in concentramento */
export type Venue = 'home' | 'away' | 'neutral';

/** Impostazioni globali della storia (intestazione, footer, stile) */
export interface StoryConfig {
  /** Giornata del maschile, es. "6°" */
  titleNumber: string;
  /** Giornata del femminile, es. "3° - 4°" */
  femaleTitleNumber: string;
  titleText: string;
  subtitle: string;
  globalDate: string;
  globalTime: string;
  clubName: string;
  /** Footer delle storie */
  website: string;
  postTitle: string;
  /** Footer del post */
  postWebsite: string;
  /** Ultima scelta tra Storia e Post */
  mode: ImageMode;
  theme: Theme;
  /** Se attivo, mette l'avversario a sinistra quando in trasferta */
  autoSwapAway: boolean;
  showLogos: boolean;
  /** Logo società caricato dall'utente (data URL) */
  customClubLogo: string | null;
  /** @deprecated Mai utilizzato: mantenuto solo per compatibilità con i dati già salvati */
  customFitetLogo?: string | null;
}

/** Singola partita, usata sia dalla storia sia dal post */
export interface Match {
  id: string;
  /** Squadra fissa. `null`: partita salvata in passato che non corrisponde a nessuna squadra */
  teamId: TeamId | null;
  category: string;
  girone: string;
  ourTeam: string;
  /** Se falso la partita resta nell'editor ma non compare nelle immagini */
  plays: boolean;
  venue: Venue;
  /** Dicitura personalizzata accanto al pin (es. "A BERGAMO"). Vuota: quella standard */
  locationText: string;
  opponent: string;
  date: string;
  /** Orario: se vuoto viene mostrata solo la data */
  time: string;
  opponentColor: string;
  /** Punteggi: `null` finché non vengono inseriti */
  ourScore: number | null;
  theirScore: number | null;
}
