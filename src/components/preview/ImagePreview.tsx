import { useEffect, useRef } from 'react';
import type { GeneratedImage } from '../../export/buildImages';

interface ImagePreviewProps {
  image: GeneratedImage;
  clubLogo: HTMLImageElement | null;
  /** Cambia quando i font sono pronti, per ridisegnare */
  fontsReady: boolean;
}

/** Anteprima live: stesso disegno del PNG, ridotto via CSS */
export function ImagePreview({ image, clubLogo, fontsReady }: ImagePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    // Riassegnare le dimensioni azzera disegno e stato del contesto
    canvas.width = image.width;
    canvas.height = image.height;
    image.draw(ctx, clubLogo);
  }, [image, clubLogo, fontsReady]);

  const isStory = image.height / image.width > 1.5;

  return (
    <figure className={isStory ? 'w-[300px] sm:w-[320px]' : 'w-full max-w-[430px]'}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Anteprima di ${image.fileName}: ${image.matchCount} partite`}
        className="block w-full h-auto rounded-2xl shadow-2xl"
      />
      <figcaption className="mt-2 text-center text-[11px] font-medium text-slate-500 break-all">
        {image.fileName}
      </figcaption>
    </figure>
  );
}
