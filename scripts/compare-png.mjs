// Confronta i PNG esportati con quelli di riferimento, per verificare i refactor.
//
// Con l'app avviata (npm run dev o npm run preview):
//   node scripts/compare-png.mjs capture <cartella> [url]
//   node scripts/compare-png.mjs compare <cartella> [url]
//
// I riferimenti vanno tenuti fuori dal repository: dipendono da browser e macchina.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const [mode, dir, url = 'http://localhost:5173/'] = process.argv.slice(2);
if (!['capture', 'compare'].includes(mode) || !dir) {
  console.error('Uso: node scripts/compare-png.mjs capture|compare <cartella> [url]');
  process.exit(2);
}

const CONFIG_KEY = 'asca_story_config_v1';
const MATCHES_KEY = 'asca_story_matches_v1';

const baseConfig = {
  titleNumber: '7°',
  titleText: 'GIORNATA FITET',
  subtitle: 'M A T C H D A Y',
  globalDate: '23 NOVEMBRE',
  globalTime: '15.15',
  clubName: 'ASCA TT',
  website: 'www.ascatt.it',
  theme: 'fitet-light',
  autoSwapAway: false,
  showLogos: true,
  customClubLogo: null,
};

// Partite nel formato salvato prima delle squadre fisse: ogni confronto prova anche la conversione dei dati.
// Al massimo 4 partite per scenario, quindi un solo PNG da scaricare.
const makeMatch = (id, category, girone, ourTeam, opponent, opponentColor, overrides = {}) => ({
  id,
  category,
  girone,
  isHome: true,
  locationText: 'IN CASA',
  ourTeam,
  opponent,
  date: '20 DICEMBRE',
  time: '10.00',
  opponentColor,
  ...overrides,
});

const AWAY = { isHome: false, locationText: 'IN TRASFERTA' };

const MIXED = [
  makeMatch('s1', 'C2', 'GIR. C', 'ASCA TT "A"', 'TT MONZA', '#b91c1c'),
  makeMatch('s2', 'C2', 'GIR. E', 'ASCA TT "B"', 'PSG LIMITO', '#1e40af', AWAY),
  makeMatch('s3', 'D1', 'GIR. C', 'ASCA TT', 'CSI MORBEGNO', '#d97706'),
  makeMatch('s4', 'D2', 'GIR. K', 'ASCA TT', 'TT BANFI', '#047857', { ...AWAY, date: '22 DICEMBRE', time: '21.00' }),
];
const D3 = [
  makeMatch('s5', 'D3', 'GIR. MI F', 'ASCA TT "A"', 'BERNATE ROSSA', '#b91c1c', AWAY),
  makeMatch('s6', 'D3', 'GIR. MI D', 'ASCA TT "B"', 'COBRA KAI', '#6b21a8', { ...AWAY, locationText: 'A BERGAMO' }),
  makeMatch('s7', 'D3', 'GIR. MI G', 'ASCA TT "C"', 'S. MICHELE', '#0f172a'),
];
const FEMALE = [
  makeMatch('s8', 'SERIE B FEMM.', 'GIR. C', 'ASCA TT IN ROSA', 'BONACOSSA', '#0284c7', { locationText: 'CONCENTRAMENTO' }),
  makeMatch('s9', 'SERIE B FEMM.', 'GIR. C', 'ASCA TT IN ROSA', 'VALLECAMONICA', '#047857', { locationText: 'CONCENTRAMENTO' }),
];
const withAll = (matches, overrides) => matches.map((match) => ({ ...match, ...overrides }));

const scenarios = [];
for (const theme of ['fitet-light', 'asca-dark']) {
  scenarios.push(
    { name: `${theme}-1`, config: { theme }, matches: MIXED.slice(0, 1) },
    { name: `${theme}-c2-d1-d2`, config: { theme }, matches: MIXED },
    { name: `${theme}-d3`, config: { theme }, matches: D3 },
    { name: `${theme}-femminile`, config: { theme, titleNumber: '3° - 4°' }, matches: FEMALE },
    { name: `${theme}-senza-stemmi`, config: { theme, showLogos: false }, matches: MIXED },
    { name: `${theme}-inverti-trasferta`, config: { theme, autoSwapAway: true }, matches: MIXED },
    { name: `${theme}-senza-orario`, config: { theme }, matches: withAll(MIXED, { time: '' }) },
    { name: `${theme}-logo-quadrato`, config: { theme }, logo: [256, 256], matches: MIXED },
    { name: `${theme}-logo-largo`, config: { theme }, logo: [400, 160], matches: MIXED },
    {
      name: `${theme}-nomi-lunghi`,
      config: { theme },
      matches: withAll(D3, { opponent: 'ASD GRUPPO GIOVANILE S. MICHELE "B"' }),
    },
    { name: `${theme}-stemma-chiaro`, config: { theme }, matches: withAll(D3, { opponentColor: '#ffffff' }) },
  );
}

const sha = (buffer) => createHash('sha256').update(buffer).digest('hex');

const makeLogo = (page, [width, height]) =>
  page.evaluate(([w, h]) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) / 3, 0, Math.PI * 2);
    ctx.fill();
    return canvas.toDataURL('image/png');
  }, [width, height]);

const browser = await chromium.launch();
const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1400, height: 1000 } });
const page = await context.newPage();
await mkdir(dir, { recursive: true });

let failures = 0;
for (const scenario of scenarios) {
  await page.goto(url);
  const logo = scenario.logo ? await makeLogo(page, scenario.logo) : null;
  await page.evaluate(
    ([configKey, matchesKey, config, matches]) => {
      localStorage.setItem(configKey, JSON.stringify(config));
      localStorage.setItem(matchesKey, JSON.stringify(matches));
    },
    [CONFIG_KEY, MATCHES_KEY, { ...baseConfig, ...scenario.config, customClubLogo: logo }, scenario.matches],
  );
  await page.reload();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /^Scarica/ }).click(),
  ]);
  const png = await readFile(await download.path());
  const file = path.join(dir, `${scenario.name}.png`);

  if (mode === 'capture') {
    await writeFile(file, png);
    console.log(`salvato  ${scenario.name}`);
  } else if (sha(png) === sha(await readFile(file))) {
    console.log(`uguale   ${scenario.name}`);
  } else {
    failures += 1;
    await writeFile(path.join(dir, `${scenario.name}.diverso.png`), png);
    console.log(`DIVERSO  ${scenario.name}`);
  }
}

await browser.close();
if (mode === 'compare') console.log(failures ? `\n${failures} scenari diversi` : '\nTutti gli scenari sono identici');
process.exit(failures ? 1 : 0);
