import { describe, expect, it } from 'vitest';
import { DEFAULT_MATCHES } from '../constants/defaults';
import { TEAMS } from '../constants/teams';
import { assignMatchToTeam, canRemoveMatch, getInitials, getLocationLabel, getPlayingMatches, getTeamSides, hasMatchTime } from './teams';

const match = { ...DEFAULT_MATCHES[0], opponent: 'PSG LIMITO' };

describe('getInitials', () => {
  it('usa le prime due parole', () => expect(getInitials('psg limito nord')).toBe('PL'));
  it('ripiega su TT se il nome è vuoto o di soli spazi', () => {
    expect(getInitials('')).toBe('TT');
    expect(getInitials('   ')).toBe('TT');
    expect(getInitials(undefined)).toBe('TT');
  });
});

describe('getTeamSides', () => {
  it('tiene la nostra squadra a sinistra senza inversione', () => {
    expect(getTeamSides({ ...match, venue: 'away' }, false).leftTeam).toBe(match.ourTeam);
  });
  it('mette l’avversario a sinistra in trasferta con inversione', () => {
    expect(getTeamSides({ ...match, venue: 'away' }, true).leftTeam).toBe(match.opponent);
    expect(getTeamSides({ ...match, venue: 'home' }, true).leftTeam).toBe(match.ourTeam);
  });
});

describe('dicitura luogo', () => {
  it('dipende dal luogo', () => {
    expect(getLocationLabel({ ...match, venue: 'home' })).toBe('IN CASA');
    expect(getLocationLabel({ ...match, venue: 'away' })).toBe('IN TRASFERTA');
    expect(getLocationLabel({ ...match, venue: 'neutral' })).toBe('CONCENTRAMENTO');
  });
  it('dà la precedenza al testo personalizzato', () => {
    expect(getLocationLabel({ ...match, venue: 'away', locationText: 'A BERGAMO' })).toBe('A BERGAMO');
  });
});

describe('getPlayingMatches', () => {
  it('segue l’ordine della tabella ed esclude chi non gioca o non è riconosciuto', () => {
    const matches = [...DEFAULT_MATCHES].reverse().map((item) => ({ ...item, plays: item.teamId !== 'd1' }));
    matches.push({ ...match, id: 'x', teamId: null });
    expect(getPlayingMatches(matches, 'maschile').map((item) => item.teamId)).toEqual([
      'c2-a', 'c2-b', 'd2', 'd3-a', 'd3-b', 'd3-c',
    ]);
    expect(getPlayingMatches(matches, 'femminile')).toHaveLength(1);
  });
});

describe('hasMatchTime', () => {
  it('ignora gli spazi', () => {
    expect(hasMatchTime({ ...match, time: '  ' })).toBe(false);
    expect(hasMatchTime({ ...match, time: '15.15' })).toBe(true);
  });
});

describe('canRemoveMatch', () => {
  it('lascia sempre almeno una partita per squadra', () => {
    const extra = { ...match, id: 'extra' };
    expect(canRemoveMatch(DEFAULT_MATCHES, match)).toBe(false);
    expect(canRemoveMatch([...DEFAULT_MATCHES, extra], extra)).toBe(true);
    expect(canRemoveMatch(DEFAULT_MATCHES, { ...match, teamId: null })).toBe(true);
  });
});

describe('assignMatchToTeam', () => {
  const doubtful = { ...match, id: 'dubbia', teamId: null, category: 'D3', girone: 'GIR. MI I' };
  it('prende il posto della partita vuota', () => {
    const result = assignMatchToTeam([...DEFAULT_MATCHES, doubtful], 'dubbia', TEAMS[1]);
    expect(result).toHaveLength(DEFAULT_MATCHES.length);
    expect(result.filter((item) => item.teamId === 'c2-b')).toEqual([
      { ...doubtful, teamId: 'c2-b', category: 'C2', girone: 'GIR. E', ourTeam: 'ASCA TT "B"' },
    ]);
  });
  it('non tocca una partita già compilata', () => {
    const filled = DEFAULT_MATCHES.map((item) => ({ ...item, opponent: 'TT BANFI' }));
    expect(assignMatchToTeam([...filled, doubtful], 'dubbia', TEAMS[1])).toHaveLength(filled.length + 1);
  });
});
