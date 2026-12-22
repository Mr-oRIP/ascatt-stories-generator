import { describe, expect, it } from 'vitest';
import { formatPostDate } from './dates';

describe('formatPostDate', () => {
  it('riconosce le date scritte in modi diversi', () => {
    expect(formatPostDate('13 DICEMBRE')).toBe('DIC 13');
    expect(formatPostDate('sabato 15 novembre')).toBe('NOV 15');
    expect(formatPostDate('20 - 21 dicembre')).toBe('DIC 20-21');
    expect(formatPostDate('07/02/2026')).toBe('FEB 7');
  });
  it('lascia com’è ciò che non riconosce', () => {
    expect(formatPostDate('da definire')).toBe('DA DEFINIRE');
    expect(formatPostDate('')).toBe('');
  });
});
