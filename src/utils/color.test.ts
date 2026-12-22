import { describe, expect, it } from 'vitest';
import { OPPONENT_PALETTE } from '../constants/defaults';
import { needsDarkText } from './color';

describe('needsDarkText', () => {
  it('sceglie le scritte scure sui colori chiari', () => {
    for (const color of ['#ffffff', '#f1f5f9', '#facc15', '#3bea00']) expect(needsDarkText(color)).toBe(true);
  });
  it('tiene le scritte bianche sugli altri', () => {
    for (const color of [...OPPONENT_PALETTE, '#f97316', '#000000']) expect(needsDarkText(color)).toBe(false);
    expect(needsDarkText('')).toBe(false);
  });
});
