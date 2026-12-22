import { describe, expect, it } from 'vitest';
import { getResult, parseScore } from './results';

describe('getResult', () => {
  it('guarda solo il nostro risultato', () => {
    expect(getResult({ ourScore: 4, theirScore: 3 })).toBe('win');
    expect(getResult({ ourScore: 0, theirScore: 7 })).toBe('loss');
  });
  it('non assegna un esito a pareggi e punteggi incompleti', () => {
    expect(getResult({ ourScore: 3, theirScore: 3 })).toBe('draw');
    expect(getResult({ ourScore: 0, theirScore: null })).toBe('missing');
    expect(getResult({ ourScore: null, theirScore: null })).toBe('missing');
  });
});

describe('parseScore', () => {
  it('distingue lo zero dal campo vuoto', () => {
    expect(parseScore('0')).toBe(0);
    expect(parseScore('')).toBeNull();
    expect(parseScore('4a')).toBe(4);
  });
});
