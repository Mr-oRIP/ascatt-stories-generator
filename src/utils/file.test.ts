import { describe, expect, it } from 'vitest';
import { buildStoryFileName } from './file';

describe('buildStoryFileName', () => {
  it('toglie i simboli dal numero di giornata', () => {
    expect(buildStoryFileName('5°', 'd3')).toBe('storia-matchday-ascatt-5-d3.png');
  });
  it('tiene separate le giornate doppie', () => {
    expect(buildStoryFileName('3° - 4°', 'femminile')).toBe('storia-matchday-ascatt-3-4-femminile.png');
  });
  it('usa matchday se il numero è vuoto', () => {
    expect(buildStoryFileName('', 'd3')).toBe('storia-matchday-ascatt-matchday-d3.png');
  });
  it('usa fitet se restano solo simboli', () => {
    expect(buildStoryFileName('°', 'd3')).toBe('storia-matchday-ascatt-fitet-d3.png');
  });
});
