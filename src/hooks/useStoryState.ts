import { useEffect, useState } from 'react';
import {
  DEFAULT_CONFIG,
  DEFAULT_MATCHES,
  OPPONENT_PALETTE,
} from '../constants/defaults';
import type { Team } from '../constants/teams';
import type { Match, StoryConfig } from '../types/story';
import { createMatchId } from '../utils/ids';
import { loadConfig, loadMatches, saveConfig, saveMatches } from '../utils/persistence';
import { startNewRound } from '../utils/round';
import { assignMatchToTeam, canRemoveMatch } from '../utils/teams';

/** Partita in più per una squadra già presente (recuperi, weekend con più incontri) */
const createMatch = (config: StoryConfig, position: number, team: Team): Match => ({
  id: createMatchId(),
  teamId: team.id,
  category: team.category,
  girone: team.girone,
  ourTeam: team.name,
  plays: true,
  venue: 'home',
  locationText: '',
  opponent: '',
  date: config.globalDate,
  time: config.globalTime,
  opponentColor: OPPONENT_PALETTE[position % OPPONENT_PALETTE.length],
  ourScore: null,
  theirScore: null,
});

/** Stato della storia (impostazioni e partite), con salvataggio automatico nel browser */
export function useStoryState() {
  const [config, setConfig] = useState(loadConfig);
  const [matches, setMatches] = useState(loadMatches);
  const [configSaved, setConfigSaved] = useState(true);
  const [matchesSaved, setMatchesSaved] = useState(true);

  // Il setState riporta solo l'esito della scrittura nel browser: se non cambia, React non ridisegna
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConfigSaved(saveConfig(config));
  }, [config]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMatchesSaved(saveMatches(matches));
  }, [matches]);

  const updateConfig = <K extends keyof StoryConfig>(field: K, value: StoryConfig[K]) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  const updateMatch = <K extends keyof Match>(id: string, field: K, value: Match[K]) => {
    setMatches((prev) =>
      prev.map((match) => {
        if (match.id !== id) return match;
        const updated: Match = { ...match, [field]: value };
        // La dicitura personalizzata vale per il luogo di prima
        if (field === 'venue' && value !== match.venue) updated.locationText = '';
        return updated;
      })
    );
  };

  const addMatch = (team: Team) => {
    setMatches((prev) => [...prev, createMatch(config, prev.length, team)]);
  };

  const removeMatch = (id: string) => {
    setMatches((prev) => {
      const target = prev.find((match) => match.id === id);
      return target && canRemoveMatch(prev, target) ? prev.filter((match) => match !== target) : prev;
    });
  };

  const assignTeam = (id: string, team: Team) => {
    setMatches((prev) => assignMatchToTeam(prev, id, team));
  };

  const newRound = () => {
    const next = startNewRound({ config, matches });
    setConfig(next.config);
    setMatches(next.matches);
  };

  const applyGlobalDateToAll = () => {
    setMatches((prev) => prev.map((match) => ({ ...match, date: config.globalDate })));
  };

  const resetDefaults = () => {
    setConfig(DEFAULT_CONFIG);
    setMatches(DEFAULT_MATCHES);
  };

  return {
    config,
    matches,
    isSaved: configSaved && matchesSaved,
    updateConfig,
    updateMatch,
    addMatch,
    removeMatch,
    assignTeam,
    newRound,
    applyGlobalDateToAll,
    resetDefaults,
  };
}

export type StoryState = ReturnType<typeof useStoryState>;
