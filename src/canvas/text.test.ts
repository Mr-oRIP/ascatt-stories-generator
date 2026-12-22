import { describe, expect, it } from 'vitest';
import { fitText } from './text';

/** Ogni carattere è largo metà della dimensione */
const measure = (text: string, size: number) => (text.length * size) / 2;

describe('fitText', () => {
  it('lascia su una riga i nomi che entrano', () => {
    expect(fitText('TT MELZO', 200, 20, 14, measure)).toEqual({ lines: ['TT MELZO'], size: 20 });
  });
  it('va a capo in modo equilibrato senza rimpicciolire', () => {
    expect(fitText('ASD GRUPPO GIOVANILE S. MICHELE', 200, 20, 14, measure)).toEqual({
      lines: ['ASD GRUPPO', 'GIOVANILE S. MICHELE'],
      size: 20,
    });
  });
  it('rimpicciolisce solo se due righe non bastano, fino al minimo', () => {
    expect(fitText('ABCDEFGHIJKLMNOPQRSTUVWX', 200, 20, 14, measure).size).toBe(16);
    expect(fitText('A'.repeat(80), 200, 20, 14, measure).size).toBe(14);
  });
});
