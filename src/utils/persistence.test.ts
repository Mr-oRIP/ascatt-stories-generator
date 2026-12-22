import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_CONFIG, DEFAULT_MATCHES } from '../constants/defaults';
import { MATCHES_BACKUP_KEY, STORAGE_KEYS } from '../constants/storage';
import { loadConfig, loadMatches, saveConfig, saveMatches } from './persistence';

const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  });
});

describe('chiavi di salvataggio', () => {
  it('non cambiano, per non perdere i dati degli utenti', () => {
    expect(STORAGE_KEYS).toEqual({ config: 'asca_story_config_v1', matches: 'asca_story_matches_v1' });
  });
});

describe('loadMatches', () => {
  it('usa i default senza dati, con JSON rotto o con dati non validi', () => {
    expect(loadMatches()).toBe(DEFAULT_MATCHES);
    for (const saved of ['{rotto', '{}', '[]', '[1, null]', '"testo"']) {
      store.set(STORAGE_KEYS.matches, saved);
      expect(loadMatches()).toBe(DEFAULT_MATCHES);
    }
  });
  it('conserva le partite valide e completa i campi mancanti', () => {
    store.set(STORAGE_KEYS.matches, JSON.stringify([{ id: 'a', opponent: 'TT BANFI', isHome: false }]));
    expect(loadMatches()[0]).toMatchObject({
      id: 'a', opponent: 'TT BANFI', teamId: null, venue: 'away', time: '', date: '', ourScore: null,
    });
  });
  it('rilegge tutto ciò che salva, punteggi compresi', () => {
    const matches = DEFAULT_MATCHES.map((match, index) => ({
      ...match, plays: index % 2 === 0, venue: 'neutral' as const, opponent: `TT ${index}`, ourScore: 0, theirScore: 7,
    }));
    saveMatches(matches);
    expect(loadMatches()).toEqual(matches);
    expect(store.has(MATCHES_BACKUP_KEY)).toBe(false);
  });
});

describe('conversione delle partite salvate prima delle squadre fisse', () => {
  const legacy = (id: string, category: string, girone: string, ourTeam: string, extra = {}) => ({
    id, category, girone, ourTeam, isHome: true, locationText: 'IN CASA', opponent: `AVV ${id}`,
    date: '20 DICEMBRE', time: '10.00', opponentColor: '#ffffff', ...extra,
  });
  // Come nelle storie già pubblicate, compresa la "B" di C2 salvata con il girone automatico
  const saved = [
    legacy('1', 'C2', 'GIR. C', 'ASCA TT "A"'),
    legacy('2', 'D3', 'GIR. MI I', 'ASCA TT "B"'),
    legacy('3', 'D1', 'GIR. C', 'ASCA TT', { isHome: false, locationText: 'A BERGAMO' }),
    legacy('4', 'D2', 'gir k', 'ASCA TT'),
    legacy('5', 'D3', 'GIR. MI Z', 'ASCA TT "C"'),
    legacy('6', 'SERIE B FEMM.', 'GIR. C', 'ASCA TT IN ROSA', { locationText: 'CONCENTRAMENTO' }),
    legacy('7', 'SERIE C FEMM.', 'GIR. A', 'ASCA TT FEMM.', { isHome: false, locationText: 'CONCENTRAMENTO' }),
  ];

  it('abbina le squadre e lascia da sistemare i casi dubbi', () => {
    store.set(STORAGE_KEYS.matches, JSON.stringify(saved));
    const matches = loadMatches();
    expect(matches.slice(0, 7).map((match) => match.teamId)).toEqual([
      'c2-a', null, 'd1', 'd2', 'd3-c', 'femminile', 'femminile',
    ]);
    expect(matches[6]).toMatchObject({ category: 'SERIE B FEMM.', ourTeam: 'ASCA TT IN ROSA', venue: 'neutral' });
  });
  it('non perde avversari, date, orari, colori e diciture personalizzate', () => {
    store.set(STORAGE_KEYS.matches, JSON.stringify(saved));
    loadMatches().slice(0, 7).forEach((match, index) => {
      const { id, opponent, date, time, opponentColor } = saved[index];
      expect(match).toMatchObject({ id, opponent, date, time, opponentColor, plays: true });
    });
    expect(loadMatches()[2]).toMatchObject({ venue: 'away', locationText: 'A BERGAMO' });
  });
  it('aggiunge le squadre assenti come "non gioca"', () => {
    store.set(STORAGE_KEYS.matches, JSON.stringify(saved));
    expect(loadMatches().slice(7).map(({ teamId, plays }) => [teamId, plays])).toEqual([
      ['c2-b', false], ['d3-a', false], ['d3-b', false],
    ]);
  });
  it('tiene una copia dei dati originali e non la sovrascrive', () => {
    store.set(STORAGE_KEYS.matches, JSON.stringify(saved));
    loadMatches();
    store.set(STORAGE_KEYS.matches, JSON.stringify(saved.slice(0, 1)));
    loadMatches();
    expect(JSON.parse(store.get(MATCHES_BACKUP_KEY)!)).toEqual(saved);
  });
  it('non indovina se due partite hanno lo stesso nome', () => {
    store.set(STORAGE_KEYS.matches, JSON.stringify([
      legacy('1', 'D2', 'GIR. F', 'ASCA TT'), legacy('2', 'D2', 'GIR. I', 'ASCA TT'),
    ]));
    expect(loadMatches().slice(0, 2).map((match) => match.teamId)).toEqual([null, null]);
  });
});

describe('loadConfig', () => {
  it('unisce i dati salvati ai default', () => {
    store.set(STORAGE_KEYS.config, JSON.stringify({ titleNumber: '9°' }));
    expect(loadConfig()).toEqual({ ...DEFAULT_CONFIG, titleNumber: '9°', femaleTitleNumber: '9°' });
  });
  it('non tocca la giornata del femminile se è già salvata', () => {
    store.set(STORAGE_KEYS.config, JSON.stringify({ titleNumber: '9°', femaleTitleNumber: '3° - 4°' }));
    expect(loadConfig().femaleTitleNumber).toBe('3° - 4°');
  });
  it('ignora dati non validi', () => {
    store.set(STORAGE_KEYS.config, '[1,2]');
    expect(loadConfig()).toBe(DEFAULT_CONFIG);
  });
});

describe('salvataggio', () => {
  it('un errore sul config non impedisce di salvare le partite', () => {
    vi.stubGlobal('localStorage', {
      setItem: (key: string, value: string) => {
        if (key === STORAGE_KEYS.config) throw new DOMException('pieno', 'QuotaExceededError');
        store.set(key, value);
      },
    });
    expect(saveConfig(DEFAULT_CONFIG)).toBe(false);
    expect(saveMatches(DEFAULT_MATCHES)).toBe(true);
    expect(store.has(STORAGE_KEYS.matches)).toBe(true);
  });
});
