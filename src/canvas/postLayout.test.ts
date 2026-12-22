import { describe, expect, it } from 'vitest';
import { MAX_MATCHES_PER_POST } from '../utils/split';
import { computePostLayout, ROWS_AREA_BOTTOM, ROWS_AREA_TOP } from './postLayout';

describe('computePostLayout', () => {
  it('fino al massimo consentito le righe restano nell’area e abbastanza alte', () => {
    for (let count = 1; count <= MAX_MATCHES_PER_POST; count += 1) {
      const { rowH, gap, startY } = computePostLayout(count);
      expect(startY).toBeGreaterThanOrEqual(ROWS_AREA_TOP);
      expect(startY + rowH * count + gap * (count - 1)).toBeLessThanOrEqual(ROWS_AREA_BOTTOM + 0.001);
      expect(rowH).toBeGreaterThanOrEqual(98);
    }
  });
});
