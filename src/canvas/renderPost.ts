import { DEFAULT_CONFIG } from '../constants/defaults';
import type { Match, StoryConfig } from '../types/story';
import { drawBackground } from './drawBackground';
import { drawClubBadge } from './drawHeader';
import { drawPostRow } from './drawPostRow';
import { computePostLayout, POST_HEIGHT as H, POST_SCALE, POST_WIDTH as W } from './postLayout';
import { getPalette, type StoryPalette } from './theme';

export interface PostScene {
  config: StoryConfig;
  matches: Match[];
  /** Es. "DIC 13 - 6° GIORNATA" */
  subtitle: string;
  clubLogo: HTMLImageElement | null;
}

const TITLE_FONT_SIZE = 84;
const TITLE_MAX_WIDTH = W - 110;
const BADGE_SCALE = 0.78;

/** Titolo con la prima parola in evidenza, ridotto se non entra */
function drawPostTitle(ctx: CanvasRenderingContext2D, title: string, palette: StoryPalette): void {
  const [first, ...others] = title.trim().toUpperCase().split(/\s+/);
  const accent = others.length > 0 ? `${first} ` : first;
  const rest = others.join(' ');
  const setFont = (size: number) => {
    ctx.font = `900 ${size}px "Inter", "Arial Black", sans-serif`;
  };

  ctx.save();
  ctx.letterSpacing = '-2px';
  setFont(TITLE_FONT_SIZE);
  const naturalW = ctx.measureText(accent + rest).width;
  if (naturalW > TITLE_MAX_WIDTH) setFont(Math.floor((TITLE_FONT_SIZE * TITLE_MAX_WIDTH) / naturalW));

  const accentW = ctx.measureText(accent).width;
  const startX = (W - accentW - ctx.measureText(rest).width) / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.titleNumber;
  ctx.fillText(accent, startX, 272);
  ctx.fillStyle = palette.titleText;
  ctx.fillText(rest, startX + accentW, 272);
  ctx.restore();
}

/** Disegna il post dei risultati, con lo stesso stile delle storie */
export function renderPost(ctx: CanvasRenderingContext2D, { config, matches, subtitle, clubLogo }: PostScene): void {
  const palette = getPalette(config.theme);
  const layout = computePostLayout(matches.length);

  ctx.save();
  ctx.scale(POST_SCALE, POST_SCALE);
  ctx.imageSmoothingQuality = 'high';

  drawBackground(ctx, palette, { width: W, height: H, topRibbon: 0.76, bottomRibbon: 0.42 });

  ctx.save();
  ctx.translate((W / 2) * (1 - BADGE_SCALE), 38 - 58 * BADGE_SCALE);
  ctx.scale(BADGE_SCALE, BADGE_SCALE);
  drawClubBadge(ctx, config.clubName, palette, clubLogo);
  ctx.restore();

  drawPostTitle(ctx, config.postTitle || DEFAULT_CONFIG.postTitle, palette);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.letterSpacing = '5px';
  ctx.font = '700 30px "Inter", Arial, sans-serif';
  ctx.fillStyle = palette.postSubtitle;
  // La spaziatura dopo l'ultima lettera sposterebbe il testo a sinistra
  ctx.fillText(subtitle.toUpperCase(), W / 2 + 2.5, 326, W - 110);
  ctx.restore();

  matches.forEach((match, index) => drawPostRow(ctx, match, index, layout, palette));

  ctx.textAlign = 'center';
  ctx.font = 'italic 800 28px "Inter", Arial, sans-serif';
  ctx.fillStyle = palette.footer;
  ctx.fillText(config.postWebsite || DEFAULT_CONFIG.postWebsite, W / 2, 1304, 720);
  ctx.restore();
}
