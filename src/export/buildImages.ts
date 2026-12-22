import { STORY_HEIGHT, STORY_WIDTH } from '../canvas/constants';
import { renderStory } from '../canvas/renderStory';
import type { Match, StoryConfig } from '../types/story';
import { buildStoryFileName } from '../utils/file';
import { splitStories, type MatchGroup } from '../utils/split';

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
export const buildStoryImages = (config: StoryConfig, matches: Match[]): GeneratedImage[] =>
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
