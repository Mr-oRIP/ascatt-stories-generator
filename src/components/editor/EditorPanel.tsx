import { CalendarPlus, RotateCcw } from 'lucide-react';
import type { StoryState } from '../../hooks/useStoryState';
import { startNewRound } from '../../utils/round';
import { MatchSections } from './MatchSections';
import { ModeSwitch } from './ModeSwitch';
import { RoundSection } from './RoundSection';
import { StyleSection } from './StyleSection';
import { TitleSection } from './TitleSection';

const RESET_MESSAGE =
  'Ripristinare squadre e impostazioni di base? Partite, punteggi, impostazioni e logo caricato andranno persi.';

/** Colonna sinistra: modifica dei dati */
export function EditorPanel({ story }: { story: StoryState }) {
  const handleReset = () => {
    if (window.confirm(RESET_MESSAGE)) story.resetDefaults();
  };

  const handleNewRound = () => {
    const { config } = startNewRound(story);
    const message =
      `Nuova giornata: maschile ${config.titleNumber}, femminile ${config.femaleTitleNumber}.\n\n` +
      'Avversari, date, orari e punteggi verranno svuotati e i recuperi tolti. Squadre e impostazioni restano.';
    if (window.confirm(message)) story.newRound();
  };

  return (
    <aside className="w-full lg:w-[470px] xl:w-[510px] bg-white border-r border-slate-200 lg:h-screen lg:overflow-y-auto shadow-sm flex-shrink-0">
      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">ASCA TT • Matchday</h1>
            <p className="text-xs text-slate-500 mt-0.5">Un solo elenco di partite per storia e post</p>
          </div>
          <button
            type="button"
            onClick={handleNewRound}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-lg transition whitespace-nowrap cursor-pointer"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Nuova giornata
          </button>
        </div>

        <ModeSwitch mode={story.config.mode} onModeChange={(mode) => story.updateConfig('mode', mode)} />

        <RoundSection
          config={story.config}
          updateConfig={story.updateConfig}
          applyGlobalDateToAll={story.applyGlobalDateToAll}
        />

        <details className="border border-slate-200 rounded-xl">
          <summary className="px-3.5 py-2.5 text-xs font-bold text-slate-600 cursor-pointer select-none">
            Stile, logo e testi
          </summary>
          <div className="p-3.5 pt-1 space-y-4">
            <StyleSection config={story.config} updateConfig={story.updateConfig} />
            <TitleSection config={story.config} updateConfig={story.updateConfig} />
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ripristina tutto
            </button>
          </div>
        </details>

        <MatchSections
          mode={story.config.mode}
          matches={story.matches}
          addMatch={story.addMatch}
          updateMatch={story.updateMatch}
          removeMatch={story.removeMatch}
          assignTeam={story.assignTeam}
        />
      </div>
    </aside>
  );
}
