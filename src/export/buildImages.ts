import { STORY_HEIGHT, STORY_WIDTH } from '../canvas/constants';
import { POST_HEIGHT, POST_SCALE, POST_WIDTH } from '../canvas/postLayout';
import { renderPost } from '../canvas/renderPost';
import { renderStory } from '../canvas/renderStory';
import type { Match, StoryConfig } from '../types/story';
import { formatPostDate } from '../utils/dates';
import { buildPostFileName, buildStoryFileName } from '../utils/file';
import { splitPosts, splitStories, type MatchGroup } from '../utils/split';

/** Immagine pronta da mostrare in anteprima o da esportare: il disegno è lo stesso */
export interface GeneratedImage {
  fileName: string;
  width: number;
  height: number;
  matchCount: number;
  draw: (ctx: CanvasRenderingContext2D, clubLogo: HTMLImageElement | null) => void;
}

const getTitleNumber = (config: StoryConfig, { section }: MatchGroup): string =>
  section === 'femminile' ? config.femaleTitleNumber : config.titleNumber;

/** Tutte le storie della giornata */
const buildStoryImages = (config: StoryConfig, matches: Match[]): GeneratedImage[] =>
  splitStories(matches).map((group) => {
    const titleNumber = getTitleNumber(config, group);
    return {
      fileName: buildStoryFileName(titleNumber, group.slug),
      width: STORY_WIDTH,
      height: STORY_HEIGHT,
      matchCount: group.matches.length,
      draw: (ctx, clubLogo) =>
        renderStory(ctx, { config: { ...config, titleNumber }, matches: group.matches, clubLogo }),
    };
  });

/** Data del post: quella del weekend per il maschile, quella della prima partita per il femminile */
const getPostSubtitle = (config: StoryConfig, { section, matches }: MatchGroup, titleNumber: string): string => {
  const matchDate = matches.find((match) => match.date.trim())?.date ?? '';
  const date = section === 'femminile' ? matchDate || config.globalDate : config.globalDate || matchDate;
  return [formatPostDate(date), `${titleNumber.trim()} GIORNATA`.trim()].filter(Boolean).join(' - ');
};

const buildPostImages = (config: StoryConfig, matches: Match[]): GeneratedImage[] =>
  splitPosts(matches).map((group) => {
    const titleNumber = getTitleNumber(config, group);
    const subtitle = getPostSubtitle(config, group, titleNumber);
    return {
      fileName: buildPostFileName(titleNumber, group.slug),
      width: POST_WIDTH * POST_SCALE,
      height: POST_HEIGHT * POST_SCALE,
      matchCount: group.matches.length,
      draw: (ctx, clubLogo) => renderPost(ctx, { config, matches: group.matches, subtitle, clubLogo }),
    };
  });

/** Immagini della giornata per la modalità scelta */
export const buildImages = (config: StoryConfig, matches: Match[]): GeneratedImage[] =>
  config.mode === 'post' ? buildPostImages(config, matches) : buildStoryImages(config, matches);
