import { Download } from 'lucide-react';
import { useState } from 'react';
import type { GeneratedImage } from '../../export/buildImages';
import { exportImages } from '../../export/exportImages';

interface ExportButtonProps {
  images: GeneratedImage[];
  clubLogoSrc: string;
}

export function ExportButton({ images, clubLogoSrc }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    setExportFailed(false);
    try {
      await exportImages(images, clubLogoSrc);
    } catch (error) {
      console.error('Errore durante la generazione PNG:', error);
      setExportFailed(true);
    } finally {
      setIsExporting(false);
    }
  };

  const label = images.length === 1 ? 'Scarica immagine' : `Scarica ${images.length} immagini`;

  return (
    <div className="mt-6 flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleExport}
        disabled={isExporting}
        className="inline-flex items-center gap-2.5 bg-[#1d63dc] hover:bg-[#1552bc] active:scale-[0.99] text-white font-extrabold text-sm px-8 py-3.5 rounded-full shadow-lg shadow-blue-600/30 transition cursor-pointer disabled:opacity-60"
      >
        <Download className="w-4 h-4" />
        {isExporting ? 'Generazione in corso...' : label}
      </button>
      <span className="text-[11px] text-slate-500 font-medium text-center">
        PNG {images[0].width} × {images[0].height} px
        {images.length > 1 && ' • se il browser lo chiede, consenti i download multipli'}
      </span>
      {exportFailed && (
        <p role="alert" className="text-xs font-medium text-red-600">
          Non è stato possibile generare i PNG. Riprova.
        </p>
      )}
    </div>
  );
}
