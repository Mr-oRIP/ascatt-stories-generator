import { Plus } from 'lucide-react';
import { FEMALE_TEAM_ID, TEAMS, type Section } from '../../constants/teams';
import type { StoryState } from '../../hooks/useStoryState';
import type { ImageMode } from '../../types/story';
import { canRemoveMatch, getPlayingMatches, getTeam } from '../../utils/teams';
import { MatchCard } from './MatchCard';

type MatchSectionsProps = { mode: ImageMode } & Pick<
  StoryState,
  'matches' | 'addMatch' | 'updateMatch' | 'removeMatch' | 'assignTeam'
>;

const ADD_BUTTON =
  'w-full py-2.5 border-2 border-dashed border-slate-300 hover:border-blue-500 text-slate-500 hover:text-blue-600 rounded-xl text-xs font-bold text-center transition cursor-pointer bg-transparent';

const MALE_TEAMS = TEAMS.filter((team) => team.section === 'maschile');

/** Elenco delle partite, diviso tra maschile e femminile nell'ordine della tabella squadre */
export function MatchSections({ mode, matches, addMatch, updateMatch, removeMatch, assignTeam }: MatchSectionsProps) {
  const unassigned = matches.filter((match) => match.teamId === null);

  const handleAdd = (teamId: string) => {
    const team = getTeam(teamId);
    if (team) addMatch(team);
  };

  const renderCards = (section: Section) =>
    TEAMS.filter((team) => team.section === section)
      .flatMap((team) => matches.filter((match) => match.teamId === team.id))
      .map((match) => (
        <MatchCard
          key={match.id}
          match={match}
          mode={mode}
          canRemove={canRemoveMatch(matches, match)}
          updateMatch={updateMatch}
          removeMatch={removeMatch}
        />
      ));

  const renderTitle = (title: string, section: Section, color: string) => (
    <h2 className={`text-xs font-extrabold uppercase tracking-wider ${color}`}>
      {title}
      <span className="ml-2 font-semibold normal-case tracking-normal text-slate-500">
        {getPlayingMatches(matches, section).length} in campo
      </span>
    </h2>
  );

  return (
    <>
      {unassigned.length > 0 && (
        <section className="space-y-2 bg-amber-50 border border-amber-300 rounded-xl p-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-800">Da sistemare</h2>
          <p className="text-xs text-amber-900">
            Partite già salvate che non corrispondono a una squadra. Non compaiono nelle immagini finché non le assegni.
          </p>
          {unassigned.map((match) => (
            <div key={match.id} className="flex flex-wrap items-center gap-2 bg-white rounded-lg p-2 text-xs">
              <span className="flex-1 min-w-40">
                <strong>
                  {match.category} {match.girone} {match.ourTeam}
                </strong>
                <br />
                contro {match.opponent || '(vuoto)'} {match.date && `• ${match.date}`}
              </span>
              <select
                value=""
                onChange={(event) => {
                  const team = getTeam(event.target.value);
                  if (team) assignTeam(match.id, team);
                }}
                aria-label={`Assegna a una squadra la partita contro ${match.opponent}`}
                className="border border-slate-300 rounded-md px-2 py-1.5 font-semibold"
              >
                <option value="">Assegna a…</option>
                {TEAMS.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.category} {team.girone} {team.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Eliminare la partita contro ${match.opponent || '(vuoto)'}?`)) removeMatch(match.id);
                }}
                className="text-red-600 font-semibold hover:underline cursor-pointer"
              >
                Elimina
              </button>
            </div>
          ))}
        </section>
      )}

      <section className="space-y-2.5">
        {renderTitle('Maschile', 'maschile', 'text-slate-700')}
        {renderCards('maschile')}
        <select
          value=""
          onChange={(event) => handleAdd(event.target.value)}
          aria-label="Aggiungi una partita maschile"
          className={ADD_BUTTON}
        >
          <option value="">+ Aggiungi partita (recupero)…</option>
          {MALE_TEAMS.map((team) => (
            <option key={team.id} value={team.id}>
              {team.category} {team.girone} {team.name}
            </option>
          ))}
        </select>
      </section>

      <section className="space-y-2.5">
        {renderTitle('Femminile', 'femminile', 'text-pink-700')}
        {renderCards('femminile')}
        <button type="button" onClick={() => handleAdd(FEMALE_TEAM_ID)} className={ADD_BUTTON}>
          <Plus className="inline w-4 h-4 mr-1" />
          Aggiungi partita femminile
        </button>
      </section>
    </>
  );
}
