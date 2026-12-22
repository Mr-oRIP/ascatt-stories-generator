import type { Venue } from '../types/story';
import type { StoryPalette } from './theme';

/** Carica un'immagine (es. logo caricato come data URL). Risolve `null` in caso di errore. */
export const loadImage = (src: string | null | undefined): Promise<HTMLImageElement | null> => {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
};

/** Traccia (senza riempire) un rettangolo con angoli arrotondati */
export const drawRoundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
};

/** Disegna un'immagine centrata in un riquadro di lato `size`, senza deformarla né tagliarla */
export const drawImageContained = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  cx: number,
  cy: number,
  size: number
): void => {
  const { naturalWidth: width, naturalHeight: height } = image;
  const longestSide = Math.max(width, height, 1);
  const drawW = (size * (width || longestSide)) / longestSide;
  const drawH = (size * (height || longestSide)) / longestSide;
  ctx.drawImage(image, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
};

/** Gradiente a due colori tra due punti */
export const linearGradient = (
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  [start, end]: readonly [string, string]
): CanvasGradient => {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  gradient.addColorStop(0, start);
  gradient.addColorStop(1, end);
  return gradient;
};

/** Segnaposto del luogo. Verde in casa e in concentramento, azzurro in trasferta (tema scuro) */
export const drawLocationPin = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  venue: Venue,
  palette: StoryPalette,
  scale = 1
): void => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = venue === 'away' ? palette.pinAway : palette.pinHome;
  ctx.beginPath();
  ctx.arc(0, -3, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-7, 1);
  ctx.lineTo(7, 1);
  ctx.lineTo(0, 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.pinHole;
  ctx.beginPath();
  ctx.arc(0, -3, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};
