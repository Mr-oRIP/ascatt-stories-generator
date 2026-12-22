import { Calendar, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { StoryState } from '../../hooks/useStoryState';
import { Field } from '../ui/Field';
import { TextField } from '../ui/TextField';

type RoundSectionProps = Pick<StoryState, 'config' | 'updateConfig' | 'applyGlobalDateToAll'>;

const INPUT = 'mt-0.5 px-2.5 py-2 text-sm font-bold rounded-lg';

/** Numero di giornata e data del weekend */
export function RoundSection({ config, updateConfig, applyGlobalDateToAll }: RoundSectionProps) {
  const [dateApplied, setDateApplied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleApplyDate = () => {
    applyGlobalDateToAll();
    setDateApplied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setDateApplied(false), 2000);
  };

  return (
    <section className="space-y-2">
      <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">Giornata</h2>
      <div className="flex flex-wrap items-end gap-2">
        <Field label="N° maschile" className="w-20">
          <TextField
            value={config.titleNumber}
            onValueChange={(value) => updateConfig('titleNumber', value)}
            placeholder="6°"
            className={INPUT}
          />
        </Field>
        <Field label="N° femminile" className="w-24">
          <TextField
            value={config.femaleTitleNumber}
            onValueChange={(value) => updateConfig('femaleTitleNumber', value)}
            placeholder="3° - 4°"
            className={INPUT}
          />
        </Field>
        <Field label="Data weekend" className="flex-1 min-w-32">
          <TextField
            value={config.globalDate}
            onValueChange={(value) => updateConfig('globalDate', value)}
            placeholder="13 DICEMBRE"
            className={`${INPUT} uppercase`}
          />
        </Field>
        <button
          type="button"
          onClick={handleApplyDate}
          title="Copia la data del weekend in tutte le partite"
          className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition whitespace-nowrap cursor-pointer"
        >
          {dateApplied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Calendar className="w-3.5 h-3.5" />}
          {dateApplied ? 'Applicata!' : 'Applica a tutte'}
        </button>
      </div>
    </section>
  );
}
