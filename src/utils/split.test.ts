import { describe, expect, it } from 'vitest';
import { DEFAULT_MATCHES } from '../constants/defaults';
import type { TeamId } from '../constants/teams';
import type { Match } from '../types/story';
import { splitPosts, splitStories } from './split';

/** Mette in campo solo le squadre indicate; una squadra ripetuta gioca più partite */
const playing = (...teamIds: TeamId[]): Match[] => [
  ...DEFAULT_MATCHES.map((match) => ({ ...match, plays: false })),
  ...teamIds.map((teamId, index) => ({
    ...DEFAULT_MATCHES.find((match) => match.teamId === teamId)!,
    id: `p${index}`,
  })),
];
const summary = (matches: Match[]) => splitStories(matches).map(({ slug, matches: part }) => [slug, part.length]);

const FOUR: TeamId[] = ['c2-a', 'c2-b', 'd1', 'd2'];
const D3: TeamId[] = ['d3-a', 'd3-b', 'd3-c'];

describe('splitStories', () => {
  it('4 maschili: una sola immagine, anche mescolando le categorie', () => {
    expect(summary(playing(...FOUR))).toEqual([['maschile', 4]]);
    expect(summary(playing('c2-a', ...D3))).toEqual([['maschile', 4]]);
  });
  it('7 maschili: C2 + D1 + D2 e D3', () => {
    expect(summary(playing(...FOUR, ...D3))).toEqual([['c2-d1-d2', 4], ['d3', 3]]);
  });
  it('7 maschili e femminile: tre immagini', () => {
    expect(summary(playing(...FOUR, ...D3, 'femminile', 'femminile'))).toEqual([
      ['c2-d1-d2', 4], ['d3', 3], ['femminile', 2],
    ]);
  });
  it('solo femminile: una immagine', () => {
    expect(summary(playing('femminile'))).toEqual([['femminile', 1]]);
  });
  it('5 D3: due immagini di sole D3, nessuna vuota', () => {
    expect(summary(playing(...D3, 'd3-a', 'd3-b'))).toEqual([['d3-1', 3], ['d3-2', 2]]);
  });
  it('divide in due anche il gruppo C2 + D1 + D2 e il femminile', () => {
    expect(summary(playing(...FOUR, 'c2-a'))).toEqual([['c2-d1-d2-1', 3], ['c2-d1-d2-2', 2]]);
    expect(summary(playing(...Array<TeamId>(5).fill('femminile')))).toEqual([['femminile-1', 3], ['femminile-2', 2]]);
  });
  it('nessuna partita in campo: nessuna immagine', () => expect(splitStories(playing())).toEqual([]));
  it('non perde e non ripete partite', () => {
    const matches = playing(...FOUR, ...D3, 'd3-a', 'd3-b', 'femminile');
    const ids = splitStories(matches).flatMap((group) => group.matches.map((match) => match.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(10);
  });
});

describe('splitPosts', () => {
  const posts = (matches: Match[]) => splitPosts(matches).map(({ slug, matches: part }) => [slug, part.length]);

  it('un post maschile e uno femminile', () => {
    expect(posts(playing(...FOUR, ...D3, 'femminile', 'femminile'))).toEqual([['maschile', 7], ['femminile', 2]]);
    expect(posts(playing('femminile'))).toEqual([['femminile', 1]]);
    expect(posts(playing())).toEqual([]);
  });
  it('divide oltre 8 righe', () => {
    expect(posts(playing(...FOUR, ...D3, 'd3-a'))).toEqual([['maschile', 8]]);
    expect(posts(playing(...FOUR, ...D3, 'd3-a', 'd3-b'))).toEqual([['maschile-1', 5], ['maschile-2', 4]]);
  });
});
