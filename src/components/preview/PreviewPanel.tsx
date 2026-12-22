import { useMemo } from 'react';
import { buildImages } from '../../export/buildImages';
import { useClubLogo } from '../../hooks/useClubLogo';
import { useStoryFonts } from '../../hooks/useStoryFonts';
import type { Match, StoryConfig } from '../../types/story';
import { getClubLogoSrc } from '../../utils/logo';
import { getExportWarnings } from '../../utils/warnings';
import { ExportButton } from './ExportButton';
import { ImagePreview } from './ImagePreview';

interface PreviewPanelProps {
  config: StoryConfig;
  matches: Match[];
}

/** Anteprima di tutte le immagini della giornata e tasto per scaricarle */
export function PreviewPanel({ config, matches }: PreviewPanelProps) {
  const images = useMemo(() => buildImages(config, matches), [config, matches]);
  const clubLogoSrc = getClubLogoSrc(config.customClubLogo);
  const clubLogo = useClubLogo(clubLogoSrc);
  const fontsReady = useStoryFonts();

  if (images.length === 0) {
    return <p className="text-sm font-medium text-slate-500">Nessuna squadra gioca: attivane almeno una.</p>;
  }

  return (
    <>
      <div className="flex flex-wrap justify-center gap-6">
        {images.map((image) => (
          <ImagePreview key={image.fileName} image={image} clubLogo={clubLogo} fontsReady={fontsReady} />
        ))}
      </div>
      <ExportButton
        key={config.mode}
        images={images}
        clubLogoSrc={clubLogoSrc}
        warnings={getExportWarnings(config.mode, matches)}
      />
    </>
  );
}
