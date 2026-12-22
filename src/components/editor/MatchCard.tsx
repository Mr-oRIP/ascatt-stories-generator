import { Trash2 } from 'lucide-react';
import type { StoryState } from '../../hooks/useStoryState';
import type { ImageMode, Match, Venue } from '../../types/story';
import { parseScore } from '../../utils/results';
import { Switch } from '../ui/Switch';
import { TextField } from '../ui/TextField';
import { ResultIcon } from './ResultIcon';

interface MatchCardProps {
  match: Match;
  mode: ImageMode;
  canRemove: boolean;
  updateMatch: StoryState['updateMatch'];
  removeMatch: StoryState['removeMatch'];
}

const VENUE_OPTIONS: Array<{ value: Venue; label: string; title: string; activeClass: string }> = [
  { value: 'home', label: 'CASA', title: 'In casa', activeClass: 'bg-emerald-600' },
  { value: 'away', label: 'TRASF.', title: 'In trasferta', activeClass: 'bg-sky-600' },
  { value: 'neutral', label: 'CONC.', title: 'Concentramento', activeClass: 'bg-violet-600' },
];

const INPUT = 'px-2.5 py-1.5 text-xs font-bold rounded-md';

/** Partita di una squadra fissa: solo i dati che cambiano ogni settimana */
export function MatchCard({ match, mode, canRemove, updateMatch, removeMatch }: MatchCardProps) {
  const update =
    <K extends keyof Match>(field: K) =>
    (value: Match[K]) =>
      updateMatch(match.id, field, value);

  const teamLabel = `${match.category} ${match.girone}, ${match.ourTeam}`;

  const scoreField = (field: 'ourScore' | 'theirScore', label: string) => (
    <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
      {label}
      <TextField
        value={match[field]?.toString() ?? ''}
        onValueChange={(value) => updateMatch(match.id, field, parseScore(value))}
        inputMode="numeric"
        className="w-11! py-1 text-center text-base font-extrabold text-slate-900 rounded-md"
      />
    </label>
  );

  return (
    <div
      role="group"
      aria-label={teamLabel}
      className={`bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 ${match.plays ? 'shadow-sm' : ''}`}
    >
      <div className="flex items-center gap-2">
        <span className={`flex items-center gap-2 min-w-0 flex-1 ${match.plays ? '' : 'opacity-50'}`}>
          <span className="bg-[#00e676] text-[#04122c] text-[11px] font-black rounded px-1.5 py-1 whitespace-nowrap">
            {match.category} {match.girone}
          </span>
          <span className="text-[13px] font-extrabold truncate">{match.ourTeam}</span>
        </span>
        {canRemove && (
          <button
            type="button"
            onClick={() => removeMatch(match.id)}
            title="Elimina questa partita"
            aria-label="Elimina questa partita"
            className="p-1 text-red-400 hover:text-red-600 rounded cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
        <span className="text-[11px] font-semibold text-slate-500">{match.plays ? 'gioca' : 'non gioca'}</span>
        <Switch label="Gioca" checked={match.plays} onCheckedChange={update('plays')} />
      </div>

      {match.plays && (
        <>
          <div className="flex items-center gap-2">
            <TextField
              value={match.opponent}
              onValueChange={update('opponent')}
              placeholder="Squadra avversaria"
              aria-label="Squadra avversaria"
              className={`${INPUT} uppercase placeholder:normal-case placeholder:font-medium`}
            />
            <input
              type="color"
              value={match.opponentColor || '#1e40af'}
              onChange={(event) => updateMatch(match.id, 'opponentColor', event.target.value)}
              title="Colore stemma avversario"
              aria-label="Colore stemma avversario"
              className="w-7 h-7 shrink-0 cursor-pointer border-0 bg-transparent p-0"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-1 min-w-40 grid grid-cols-3 bg-slate-200/80 p-0.5 rounded-md">
              {VENUE_OPTIONS.map(({ value, label, title, activeClass }) => (
                <button
                  key={value}
                  type="button"
                  title={title}
                  aria-pressed={match.venue === value}
                  onClick={() => updateMatch(match.id, 'venue', value)}
                  className={`text-[11px] font-extrabold rounded py-1.5 cursor-pointer transition ${
                    match.venue === value ? `${activeClass} text-white` : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {mode === 'story' ? (
              <>
                <TextField
                  value={match.date}
                  onValueChange={update('date')}
                  placeholder="13 DICEMBRE"
                  aria-label="Data"
                  className={`${INPUT} w-30! uppercase`}
                />
                <TextField
                  value={match.time}
                  onValueChange={update('time')}
                  placeholder="15.15"
                  title="Orario (lascia vuoto per mostrare solo la data)"
                  aria-label="Orario"
                  className={`${INPUT} w-16! text-center`}
                />
              </>
            ) : (
              <>
                {scoreField('ourScore', 'NOI')}
                {scoreField('theirScore', 'LORO')}
                <span className="w-7 flex justify-center">
                  <ResultIcon match={match} />
                </span>
              </>
            )}
          </div>

          {match.locationText && (
            <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
              Dicitura luogo
              <TextField
                value={match.locationText}
                onValueChange={update('locationText')}
                className={`${INPUT} flex-1 uppercase`}
              />
            </label>
          )}
        </>
      )}
    </div>
  );
}
