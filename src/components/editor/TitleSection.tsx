import type { StoryState } from '../../hooks/useStoryState';
import { Field } from '../ui/Field';
import { TextField } from '../ui/TextField';

type TitleSectionProps = Pick<StoryState, 'config' | 'updateConfig'>;

const INPUT = 'mt-0.5 px-3 py-2 text-xs font-semibold rounded-lg';

/** Testi che cambiano di rado */
export function TitleSection({ config, updateConfig }: TitleSectionProps) {
  return (
    <section className="space-y-2">
      <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Testi</h2>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Titolo storia">
          <TextField
            value={config.titleText}
            onValueChange={(value) => updateConfig('titleText', value)}
            placeholder="GIORNATA FITET"
            className={INPUT}
          />
        </Field>
        <Field label="Sottotitolo storia">
          <TextField
            value={config.subtitle}
            onValueChange={(value) => updateConfig('subtitle', value)}
            placeholder="M A T C H D A Y"
            className={INPUT}
          />
        </Field>
        <Field label="Footer storia">
          <TextField
            value={config.website}
            onValueChange={(value) => updateConfig('website', value)}
            placeholder="@asdascatt"
            className={INPUT}
          />
        </Field>
        <Field label="Titolo post">
          <TextField
            value={config.postTitle}
            onValueChange={(value) => updateConfig('postTitle', value)}
            placeholder="MATCHDAY RESULTS"
            className={INPUT}
          />
        </Field>
        <Field label="Footer post">
          <TextField
            value={config.postWebsite}
            onValueChange={(value) => updateConfig('postWebsite', value)}
            placeholder="www.ascatt.it"
            className={INPUT}
          />
        </Field>
        <Field label="Nome società">
          <TextField
            value={config.clubName}
            onValueChange={(value) => updateConfig('clubName', value)}
            placeholder="ASCA TT"
            className={INPUT}
          />
        </Field>
        <Field label="Orario partite aggiunte">
          <TextField
            value={config.globalTime}
            onValueChange={(value) => updateConfig('globalTime', value)}
            placeholder="15.15"
            className={INPUT}
          />
        </Field>
      </div>
    </section>
  );
}
