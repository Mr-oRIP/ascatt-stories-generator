import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG, DEFAULT_MATCHES } from '../constants/defaults';
import type { Match } from '../types/story';
import { nextMatchday, startNewRound } from './round';

describe('nextMatchday', () => {
  it('avanza di una giornata o di quante ne sono state giocate', () => {
    expect(nextMatchday('6°')).toBe('7°');
    expect(nextMatchday('9°')).toBe('10°');
    expect(nextMatchday('3° - 4°')).toBe('5° - 6°');
  });
  it('non tocca i testi senza numero', () => expect(nextMatchday('PLAYOFF')).toBe('PLAYOFF'));
});

describe('startNewRound', () => {
  const config = { ...DEFAULT_CONFIG, titleNumber: '6°', femaleTitleNumber: '3° - 4°', globalDate: '13 DICEMBRE', customClubLogo: 'logo' };
  const played: Match[] = DEFAULT_MATCHES.map((match) => ({
    ...match, venue: 'away', plays: match.teamId !== 'd2', opponent: 'TT MELZO', date: '13 DICEMBRE', time: '15.30', ourScore: 4, theirScore: 3,
  }));

  it('svuota la giornata e tiene squadre, luogo e impostazioni', () => {
    const next = startNewRound({ config, matches: played });
    expect(next.config).toEqual({ ...config, titleNumber: '7°', femaleTitleNumber: '5° - 6°', globalDate: '' });
    expect(next.matches.map((match) => match.teamId)).toEqual(DEFAULT_MATCHES.map((match) => match.teamId));
    for (const match of next.matches) {
      expect(match).toMatchObject({ venue: 'away', plays: true, opponent: '', date: '', time: '', ourScore: null, theirScore: null });
    }
  });
  it('non fa avanzare il femminile se non ha giocato', () => {
    const matches = played.map((match) => (match.teamId === 'femminile' ? { ...match, plays: false } : match));
    const next = startNewRound({ config, matches });
    expect(next.config.femaleTitleNumber).toBe('3° - 4°');
    expect(next.matches.at(-1)?.plays).toBe(false);
  });
  it('toglie i recuperi maschili, tiene le partite del femminile e quelle da sistemare', () => {
    const extra = [
      { ...played[0], id: 'recupero' },
      { ...played[7], id: 'seconda-femminile' },
      { ...played[0], id: 'dubbia', teamId: null },
    ];
    const next = startNewRound({ config, matches: [...played, ...extra] });
    expect(next.matches.map((match) => match.id).slice(8)).toEqual(['seconda-femminile', 'dubbia']);
    expect(next.matches.at(-1)).toEqual(extra[2]);
  });
});
