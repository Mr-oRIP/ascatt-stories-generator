import { Download } from 'lucide-react';
import { useState } from 'react';
import type { GeneratedImage } from '../../export/buildImages';
import { exportImages } from '../../export/exportImages';

interface ExportButtonProps {
  images: GeneratedImage[];
  clubLogoSrc: string;
  /** Dati mancanti da confermare prima di scaricare */
  warnings: string[];
}

export function ExportButton({ images, clubLogoSrc, warnings }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const [askConfirm, setAskConfirm] = useState(false);

  const handleExport = async () => {
    setAskConfirm(false);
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
        onClick={() => (warnings.length > 0 ? setAskConfirm(true) : void handleExport())}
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
      {askConfirm && warnings.length > 0 && (
        <div role="alertdialog" aria-label="Dati mancanti" className="mt-2 max-w-lg bg-amber-50 border border-amber-400 rounded-xl p-4 text-xs text-amber-900">
          <p className="font-bold">Prima di scaricare, controlla:</p>
          <ul className="mt-1.5 list-disc pl-4 space-y-1">
            {warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setAskConfirm(false)}
              className="px-3 py-2 rounded-lg bg-amber-900 text-white font-bold cursor-pointer"
            >
              Torna a correggere
            </button>
            <button
              type="button"
              onClick={() => void handleExport()}
              className="px-3 py-2 rounded-lg border border-amber-900 font-bold cursor-pointer"
            >
              Scarica comunque
            </button>
          </div>
        </div>
      )}
      {exportFailed && (
        <p role="alert" className="text-xs font-medium text-red-600">
          Non è stato possibile generare i PNG. Riprova.
        </p>
      )}
    </div>
  );
}
