import { Plus } from 'lucide-react';
import { MAX_MATCHES } from '../../constants/defaults';
import { FEMALE_TEAM_ID, TEAMS } from '../../constants/teams';
import type { StoryState } from '../../hooks/useStoryState';
import { MatchEditor } from './MatchEditor';

const FEMALE_TEAM = TEAMS.find((team) => team.id === FEMALE_TEAM_ID)!;

type MatchListProps = Pick<
  StoryState,
  'matches' | 'canAddMatch' | 'addMatch' | 'updateMatch' | 'duplicateMatch' | 'removeMatch' | 'moveMatch'
>;

export function MatchList({
  matches,
  canAddMatch,
  addMatch,
  updateMatch,
  duplicateMatch,
  removeMatch,
  moveMatch,
}: MatchListProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
          SQUADRE IN CAMPO ({matches.length})
        </h2>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => addMatch(FEMALE_TEAM)}
            disabled={!canAddMatch}
            className="inline-flex items-center gap-1 text-xs font-bold bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 px-2.5 py-1.5 rounded-lg transition disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            Femminile
          </button>
        </div>
      </div>

      <div className="space-y-3.5">
        {matches.map((match, index) => (
          <MatchEditor
            key={match.id}
            match={match}
            index={index}
            total={matches.length}
            canDuplicate={canAddMatch}
            updateMatch={updateMatch}
            duplicateMatch={duplicateMatch}
            removeMatch={removeMatch}
            moveMatch={moveMatch}
          />
        ))}
      </div>

      {!canAddMatch && (
        <p className="text-xs font-medium text-slate-500 text-center">
          Massimo {MAX_MATCHES} partite: oltre non entrano nella storia.
        </p>
      )}
    </section>
  );
}
