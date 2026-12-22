import { loadStoryFonts } from '../canvas/fonts';
import { loadImage } from '../canvas/helpers';
import { downloadBlob } from '../utils/file';
import type { GeneratedImage } from './buildImages';

/** Pausa tra un download e l'altro: senza, alcuni browser tengono solo l'ultimo */
const DOWNLOAD_PAUSE_MS = 300;

const toPng = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG non generato'))), 'image/png');
  });

/** Genera i PNG e li scarica uno dopo l'altro. Se uno non riesce, non ne scarica nessuno */
export async function exportImages(images: GeneratedImage[], clubLogoSrc: string): Promise<void> {
  const [clubLogo] = await Promise.all([loadImage(clubLogoSrc), loadStoryFonts()]);

  const files: Array<{ blob: Blob; fileName: string }> = [];
  for (const { width, height, draw, fileName } of images) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D non disponibile');
    draw(ctx, clubLogo);
    files.push({ blob: await toPng(canvas), fileName });
  }

  for (const [index, { blob, fileName }] of files.entries()) {
    if (index > 0) await new Promise((resolve) => setTimeout(resolve, DOWNLOAD_PAUSE_MS));
    downloadBlob(blob, fileName);
  }
}
