/** Squadre ASCA TT iscritte ai campionati. A inizio stagione si aggiornano solo qui */
export const TEAMS = [
  { id: 'c2-a', category: 'C2', girone: 'GIR. C', name: 'ASCA TT "A"', section: 'maschile' },
  { id: 'c2-b', category: 'C2', girone: 'GIR. E', name: 'ASCA TT "B"', section: 'maschile' },
  { id: 'd1', category: 'D1', girone: 'GIR. C', name: 'ASCA TT', section: 'maschile' },
  { id: 'd2', category: 'D2', girone: 'GIR. K', name: 'ASCA TT', section: 'maschile' },
  { id: 'd3-a', category: 'D3', girone: 'GIR. MI F', name: 'ASCA TT "A"', section: 'maschile' },
  { id: 'd3-b', category: 'D3', girone: 'GIR. MI D', name: 'ASCA TT "B"', section: 'maschile' },
  { id: 'd3-c', category: 'D3', girone: 'GIR. MI G', name: 'ASCA TT "C"', section: 'maschile' },
  { id: 'femminile', category: 'SERIE B FEMM.', girone: 'GIR. C', name: 'ASCA TT IN ROSA', section: 'femminile' },
] as const;

export type Team = (typeof TEAMS)[number];
/** Gli id finiscono nei dati salvati: non vanno cambiati */
export type TeamId = Team['id'];
export type Section = Team['section'];

export const FEMALE_TEAM_ID: TeamId = 'femminile';
