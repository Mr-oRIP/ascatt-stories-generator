import type { Match } from '../types/story';

export type Result = 'win' | 'loss' | 'draw' | 'missing';

/** Esito dal nostro punto di vista. Senza entrambi i punteggi è `missing` */
export const getResult = ({ ourScore, theirScore }: Pick<Match, 'ourScore' | 'theirScore'>): Result => {
  if (ourScore === null || theirScore === null) return 'missing';
  if (ourScore === theirScore) return 'draw';
  return ourScore > theirScore ? 'win' : 'loss';
};

/** Legge un punteggio scritto a mano: solo cifre, `null` se vuoto */
export const parseScore = (text: string): number | null => {
  const digits = text.replace(/\D/g, '').slice(0, 2);
  return digits ? Number(digits) : null;
};
