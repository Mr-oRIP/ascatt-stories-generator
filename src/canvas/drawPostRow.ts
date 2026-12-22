import type { Match } from '../types/story';
import { getResult } from '../utils/results';
import { getLocationLabel } from '../utils/teams';
import { CARD_W, CARD_X } from './constants';
import { drawLocationPin, drawRoundedRect, linearGradient } from './helpers';
import { POST_SCALE, type PostLayout } from './postLayout';
import { fitText } from './text';
import type { StoryPalette } from './theme';

/** Bordi del blocco obliquo del punteggio, dal lato sinistro della riga */
const SCORE_LEFT = 330;
const SCORE_RIGHT = 562;
const SCORE_SLANT = 26;
/** Colonna del pallino o della X, uguale per tutte le righe */
const RESULT_W = 104;

const PADDING = 20;
const RIGHT = CARD_X + CARD_W;

const font = (weight: number, size: number) => `${weight} ${size}px "Inter", Arial, sans-serif`;
/** Linea di base per centrare in verticale un testo maiuscolo */
const baseline = (centerY: number, size: number) => centerY + size * 0.364;

function drawScore(ctx: CanvasRenderingContext2D, match: Match, y: number, index: number, layout: PostLayout, palette: StoryPalette): void {
  const { rowH: h } = layout;
  // Oltre questa scala le cifre toccherebbero i bordi obliqui
  const scale = Math.min(1.12, layout.scale);
  const left = CARD_X + SCORE_LEFT;
  const right = CARD_X + SCORE_RIGHT;

  const slanted = (x0: number, x1: number) => {
    ctx.beginPath();
    ctx.moveTo(x0 + SCORE_SLANT, y);
    ctx.lineTo(x1 + SCORE_SLANT, y);
    ctx.lineTo(x1, y + h);
    ctx.lineTo(x0, y + h);
    ctx.closePath();
  };
  slanted(left, right);
  ctx.fillStyle = linearGradient(ctx, left, y, right, y + h, index % 2 === 0 ? palette.scoreEven : palette.scoreOdd);
  ctx.fill();
  if (palette.slantStrip) {
    slanted(left, left + 7);
    ctx.fillStyle = palette.slantStrip;
    ctx.fill();
  }

  const centerX = (left + right + SCORE_SLANT) / 2;
  const centerY = y + h / 2;
  const size = 74 * scale;
  const digitGap = 22 * scale;
  const maxDigitW = (SCORE_RIGHT - SCORE_LEFT) / 2 - digitGap - 6;

  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  drawRoundedRect(ctx, centerX - 9 * scale, centerY - 3.5 * scale, 18 * scale, 7 * scale, 3.5 * scale);
  ctx.fill();

  // Un punteggio a metà si leggerebbe male: meglio solo il trattino
  if (getResult(match) === 'missing') return;

  ctx.font = font(900, size);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText(String(match.ourScore), centerX - digitGap, baseline(centerY, size), maxDigitW);
  ctx.textAlign = 'left';
  ctx.fillText(String(match.theirScore), centerX + digitGap, baseline(centerY, size), maxDigitW);
}

/** Pallino verde se abbiamo vinto, X rossa se abbiamo perso. Negli altri casi niente */
function drawResult(ctx: CanvasRenderingContext2D, match: Match, y: number, h: number, scale: number, palette: StoryPalette): void {
  ctx.strokeStyle = palette.divider;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(RIGHT - RESULT_W, y + 14);
  ctx.lineTo(RIGHT - RESULT_W, y + h - 14);
  ctx.stroke();

  const result = getResult(match);
  const centerX = RIGHT - RESULT_W / 2;
  const centerY = y + h / 2;

  if (result === 'win') {
    ctx.fillStyle = palette.resultWin;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 22 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else if (result === 'loss') {
    const arm = 17 * scale;
    ctx.save();
    ctx.strokeStyle = palette.resultLoss;
    ctx.lineWidth = 11 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(centerX - arm, centerY - arm);
    ctx.lineTo(centerX + arm, centerY + arm);
    ctx.moveTo(centerX + arm, centerY - arm);
    ctx.lineTo(centerX - arm, centerY + arm);
    ctx.stroke();
    ctx.restore();
  }
}

/** Colonna sinistra: nostra squadra, categoria con girone e luogo */
function drawOurTeam(ctx: CanvasRenderingContext2D, match: Match, y: number, h: number, scale: number, palette: StoryPalette): void {
  const x = CARD_X + PADDING;
  const maxW = SCORE_LEFT - PADDING - 8;
  const name = match.ourTeam.toUpperCase();
  ctx.font = font(900, 30 * scale);
  const nameSize = 30 * scale * Math.min(1, maxW / ctx.measureText(name).width);
  const smallSize = 17 * scale;
  const pillH = 27 * scale;
  const gap = 9 * scale;
  const pinW = 24 * scale;

  const label = `${match.category} ${match.girone}`.trim().toUpperCase();
  const location = getLocationLabel(match).toUpperCase();
  ctx.font = font(900, smallSize);
  const pillW = Math.min(maxW, ctx.measureText(label).width + 20 * scale);
  ctx.font = font(800, smallSize);
  const fitsOneLine = pillW + gap + pinW + ctx.measureText(location).width <= maxW;

  const blockH = nameSize * 0.73 + gap + pillH + (fitsOneLine ? 0 : gap + smallSize);
  const top = y + (h - blockH) / 2;

  ctx.textAlign = 'left';
  ctx.font = font(900, nameSize);
  ctx.fillStyle = palette.teamName;
  ctx.fillText(name, x, top + nameSize * 0.73, maxW);

  const pillY = top + nameSize * 0.73 + gap;
  drawRoundedRect(ctx, x, pillY, pillW, pillH, 7 * scale);
  ctx.fillStyle = palette.pillFill;
  ctx.fill();
  ctx.font = font(900, smallSize);
  ctx.fillStyle = palette.pillText;
  ctx.fillText(label, x + 10 * scale, baseline(pillY + pillH / 2, smallSize), pillW - 20 * scale);

  const locationX = fitsOneLine ? x + pillW + gap : x;
  const locationY = fitsOneLine ? pillY + pillH / 2 : pillY + pillH + gap + smallSize / 2;
  drawLocationPin(ctx, locationX + 9 * scale, locationY, match.venue, palette, scale * 0.9);
  ctx.font = font(800, smallSize);
  ctx.fillStyle = palette.location;
  ctx.fillText(location, locationX + pinW, baseline(locationY, smallSize), x + maxW - locationX - pinW);
}

function drawOpponent(ctx: CanvasRenderingContext2D, match: Match, y: number, h: number, scale: number, palette: StoryPalette): void {
  const x = CARD_X + SCORE_RIGHT + SCORE_SLANT + 14;
  const maxW = RIGHT - RESULT_W - 12 - x;
  const { lines, size } = fitText((match.opponent || 'DA DEFINIRE').toUpperCase(), maxW, 27 * scale, 19, (text, fontSize) => {
    ctx.font = font(900, fontSize);
    return ctx.measureText(text).width;
  });

  ctx.font = font(900, size);
  ctx.fillStyle = palette.teamName;
  ctx.textAlign = 'left';
  const lineH = size * 1.16;
  lines.forEach((line, index) => {
    const centerY = y + h / 2 + (index - (lines.length - 1) / 2) * lineH;
    ctx.fillText(line, x, baseline(centerY, size), maxW);
  });
}

/** Riga del post: noi a sinistra, punteggio al centro, avversario e nostro esito a destra */
export function drawPostRow(ctx: CanvasRenderingContext2D, match: Match, index: number, layout: PostLayout, palette: StoryPalette): void {
  const { rowH: h, gap, startY, scale } = layout;
  const y = startY + index * (h + gap);

  // Le ombre del canvas ignorano la scala: vanno moltiplicate a mano
  ctx.save();
  ctx.shadowColor = palette.cardShadow;
  ctx.shadowBlur = 16 * POST_SCALE;
  ctx.shadowOffsetY = 5 * POST_SCALE;
  drawRoundedRect(ctx, CARD_X, y, CARD_W, h, 18);
  ctx.fillStyle = palette.cardFill;
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, CARD_X, y, CARD_W, h, 18);
  ctx.clip();
  if (palette.cardBorder) {
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  drawScore(ctx, match, y, index, layout, palette);
  drawOurTeam(ctx, match, y, h, scale, palette);
  drawOpponent(ctx, match, y, h, scale, palette);
  drawResult(ctx, match, y, h, scale, palette);
  ctx.restore();
}
