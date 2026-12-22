import type { Match } from '../types/story';
import type { Section } from '../constants/teams';
import { getPlayingMatches } from './teams';

export const MAX_MATCHES_PER_STORY = 4;
export const MAX_MATCHES_PER_POST = 8;

/** Partite che finiscono nella stessa immagine */
export interface MatchGroup {
  section: Section;
  /** Identifica l'immagine nel nome del file, es. "c2-d1-d2" */
  slug: string;
  matches: Match[];
}

/** Divide in parti il più possibile uguali, senza mai superare `max`: 5 → 3 + 2 */
const chunkEvenly = (matches: Match[], max: number): Match[][] => {
  const count = Math.ceil(matches.length / max);
  const base = Math.floor(matches.length / Math.max(1, count));
  const larger = matches.length - base * count;
  let start = 0;
  return Array.from({ length: count }, (_, index) => {
    const size = base + (index < larger ? 1 : 0);
    start += size;
    return matches.slice(start - size, start);
  });
};

/** Un gruppo per immagine, numerato solo se è stato diviso. Senza partite non produce nulla */
const toGroups = (section: Section, slug: string, matches: Match[], max: number): MatchGroup[] =>
  chunkEvenly(matches, max).map((part, index, parts) => ({
    section,
    slug: parts.length > 1 ? `${slug}-${index + 1}` : slug,
    matches: part,
  }));

/** Storie: fino a 4 maschili insieme, altrimenti le D3 a parte. Il femminile è sempre separato */
export function splitStories(matches: Match[]): MatchGroup[] {
  const male = getPlayingMatches(matches, 'maschile');
  const max = MAX_MATCHES_PER_STORY;
  const isD3 = (match: Match) => match.category === 'D3';

  const maleGroups =
    male.length <= max
      ? toGroups('maschile', 'maschile', male, max)
      : [
          ...toGroups('maschile', 'c2-d1-d2', male.filter((match) => !isD3(match)), max),
          ...toGroups('maschile', 'd3', male.filter(isD3), max),
        ];

  return [...maleGroups, ...toGroups('femminile', 'femminile', getPlayingMatches(matches, 'femminile'), max)];
}

/** Post: tutti i maschili insieme, il femminile a parte. Oltre 8 righe si divide */
export const splitPosts = (matches: Match[]): MatchGroup[] => [
  ...toGroups('maschile', 'maschile', getPlayingMatches(matches, 'maschile'), MAX_MATCHES_PER_POST),
  ...toGroups('femminile', 'femminile', getPlayingMatches(matches, 'femminile'), MAX_MATCHES_PER_POST),
];
