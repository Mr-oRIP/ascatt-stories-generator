import { describe, expect, it } from 'vitest';
import { DEFAULT_MATCHES } from '../constants/defaults';
import type { Match } from '../types/story';
import { getExportWarnings } from './warnings';

const complete: Match = { ...DEFAULT_MATCHES[0], opponent: 'TT MELZO', date: '13 DICEMBRE', ourScore: 4, theirScore: 3 };

describe('getExportWarnings', () => {
  it('non segnala nulla se i dati ci sono', () => {
    expect(getExportWarnings('story', [complete])).toEqual([]);
    expect(getExportWarnings('post', [complete])).toEqual([]);
  });
  it('segnala punteggi mancanti o pari solo per il post', () => {
    for (const scores of [{ theirScore: null }, { theirScore: 4 }]) {
      expect(getExportWarnings('post', [{ ...complete, ...scores }])).toHaveLength(1);
      expect(getExportWarnings('story', [{ ...complete, ...scores }])).toEqual([]);
    }
  });
  it('ignora chi non gioca e segnala le partite da sistemare', () => {
    expect(getExportWarnings('post', [{ ...complete, plays: false, ourScore: null }])).toEqual([]);
    expect(getExportWarnings('story', [complete, { ...complete, teamId: null }])).toHaveLength(1);
  });
});
