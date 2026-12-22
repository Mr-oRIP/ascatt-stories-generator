/**
 * Chiavi localStorage. NON modificarle: cambiandole si perderebbero
 * i dati già salvati dagli utenti.
 */
export const STORAGE_KEYS = {
  config: 'asca_story_config_v1',
  matches: 'asca_story_matches_v1',
} as const;

/** Copia delle partite com'erano prima delle squadre fisse, scritta una volta sola */
export const MATCHES_BACKUP_KEY = 'asca_story_matches_v1_backup';
