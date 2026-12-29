// Dice catalogue.
//   outer = colour of the convex-hull face planes, inner = everything else (engravings, body),
//   hl = colour the outcome is highlighted with.
//   mode: 'rest-on-face' -> outcome is the true face it lands on, the value printed on top is highlighted
//   type: 'globe' -> spherical Equal Earth die (globe.js); 'glb' -> textured model
//
// Letter dice are picked up automatically from the Desktop\alphabet_dice_stl folder:
//   d<N>_<Alphabet>.stl              e.g. d22_Hebrew.stl                -> tile "Hebrew"
//   d<N>_<Alphabet> (<version>).stl  e.g. d33_Georgian (Nuskhuri).stl   -> another version of "Georgian"
// Several files of one alphabet = one tile; the other versions can be switched to on its rolling page.
// Which version is the default: DEFAULT_VERSION below, else the file without "(...)", else the first.
export const GROUPS = [
  { id: 'number', title: 'Number dice' },
  { id: 'letter', title: 'Letter dice' },
  { id: 'misc',   title: 'Miscellaneous dice' },
];

// colour schemes
const STANDARD_BLACK = { outer: '#1b1b1b', inner: '#ffffff', hl: '#e3a21a' };   // white inside, black outside
const INVERTED_WHITE = { outer: '#ffffff', inner: '#141414', hl: '#ffb000' };   // black inside, white outside

// number dice from the dice_stl folder (every one verified: detected face count = n)
const NUMBER = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
  31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60,
  61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90,
  91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 119, 120, 121, 150, 200, 341, 365, 1000];

// letter dice colours, as on the Cults3D store pictures: [body, letters].
// Keys: alphabet name, or "alphabet (version)" for one version of it.
const W = '#ffffff', RED = '#e3201e', BLUE = '#2a45d6', GREEN = '#1fa344', GOLD = '#f0b020', YELLOW = '#f5d21f', ORANGE = '#ff7a1a';
const LETTER_COLOURS = {
  'adlam': ['#2e9a4a', RED],            'arabic': [GREEN, W],                 'aramaic': [W, '#1a1a1a'],
  'armenian (d38)': ['#f5a623', RED],   'armenian (d36)': ['#f08a1c', BLUE],  'avestan': ['#e8d23a', '#34466e'],
  'burmese': ['#c4222e', W],            'caucasian albanian': ['#e8323c', GREEN], 'coptic': ['#f2e02e', RED],
  'devanagari': ['#f0602a', GREEN],     'english': [W, RED],                  "ge'ez": ['#2e9a4a', '#ffe81a'],
  'georgian (mkhedruli)': [W, RED],     'georgian (nuskhuri)': ['#666a6e', '#4fd08a'], 'german': [W, RED],
  'glagolitic': [W, RED],               'greek': ['#2f7ae0', W],              'hebrew': ['#3a6ae8', W],
  'hiragana': [W, RED],                 'kannada': ['#2e7a4a', GOLD],         'katakana': ['#e81a1a', W],
  'kharosthi': ['#2e7a45', '#ff5a1a'],  'khmer': ['#3a4ac8', RED],            'korean': ['#f03a3a', BLUE],
  'laos': ['#1c3270', W],               'manichaean': ['#3ee88a', '#7a2fc0'], 'mongolian': ['#e8323c', BLUE],
  'nabataean': ['#f28a30', W],          'neo-tifinagh': [W, '#e3c21a'],       "n'ko": ['#e82020', GREEN],
  'ol chiki': [W, '#3a3fc0'],           'old persian': ['#e0b52a', '#2a9a3a'], 'parthian': ['#35d06a', W],
  'persian': [W, GREEN],                'phags-pa': [YELLOW, RED],            'phoenician': ['#9a35f0', W],
  'proto-sinaitic': ['#2e3a6a', GOLD],  'russian': [W, '#3a3fd0'],            'samaritan': [YELLOW, W],
  'sinhala': [ORANGE, GREEN],           'syriac': ['#3a9ef0', ORANGE],        'tamil': ['#1f9a4a', GOLD],
  'thaana': ['#d83a40', GREEN],         'thai': ['#f03030', BLUE],            'tibetan': ['#e0251f', '#ffe81a'],
  'tocharian': ['#e02020', YELLOW],     'ugaritic': ['#3a3a3a', W],           'ukrainian': ['#f2dc2a', '#2a7ae0'],
  'yazidi': [YELLOW, W],
  // added Dec 2026 (no store pictures yet)
  'runic': ['#3b4a5a', '#e8d9a8'],      'ogham': ['#2e8b57', W],              'javanese': ['#8b5a2b', W],
  'gothic': ['#7a1f2b', GOLD],          'old south arabian': ['#c2603a', W],
  'gurmukhi': ['#ff8c1a', '#1f3f8f'],   'deseret': ['#efe6d2', '#6b4423'],
  'gujarati': ['#f7c948', '#c0392b'],   'bengali': ['#006a4e', '#f42a41'],    'shavian': ['#ff6f61', W],
  'telugu': ['#2a6fd6', '#ffd21a'],     'malayalam': ['#9b2d5c', W],          'cherokee': ['#c45a1c', W],
};
// fallback for new alphabets not listed above
const PALETTE = ['#e8112d', '#ff6a00', '#00a651', '#0a6cff', '#8e2bff', '#ff1f8e', '#00a8c6', '#1f3fe0', '#d4145a', '#13b34a'];
// outcome highlight: amber on white dice, white on yellow ones, a light tint of the body colour otherwise
function highlightFor(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  if (Math.min(r, g, b) > 200) return '#ffb000';
  if (r > 200 && g > 160 && b < 120) return '#ffffff';
  return '#' + [r, g, b].map((c, i) => Math.round(c + ([255, 240, 150][i] - c) * 0.65).toString(16).padStart(2, '0')).join('');
}
function colourLetterDie(d, alphabet) {
  const key = alphabet.toLowerCase(), v = d.label ? `${key} (${d.label.toLowerCase()})` : null;
  let c = (v && LETTER_COLOURS[v]) || LETTER_COLOURS[key];
  if (!c) { let h = 0; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0; c = [PALETTE[h % PALETTE.length], W]; }
  d.outer = c[0]; d.inner = c[1]; d.hl = highlightFor(c[0]);
}
// scripts no longer in everyday use (historical, or kept for religious/liturgical use) get their own section
const HISTORICAL = new Set(['aramaic', 'avestan', 'caucasian albanian', 'coptic', 'glagolitic', 'kharosthi', 'manichaean',
  'nabataean', 'old persian', 'parthian', 'phags-pa', 'phoenician', 'proto-sinaitic', 'samaritan', 'syriac', 'tocharian',
  'ugaritic', 'yazidi', 'runic', 'ogham', 'gothic', 'old south arabian', 'deseret', 'shavian']);
export const LETTER_SECTIONS = { historical: 'Historical and liturgical alphabets' };
function letterDie(id, name, file, alphabet) {
  return { id, name, group: 'letter', sub: HISTORICAL.has(alphabet.toLowerCase()) ? 'historical' : null, file };
}

const DEFAULT_VERSION = { armenian: 'd38', georgian: 'Mkhedruli', runic: 'Elder Futhark' };
const ROULETTE_VERSIONS = [{ id: 'roulette-d37', label: 'd37 (European)' }, { id: 'roulette-d38', label: 'd38 (American)' }];
const D20_VERSIONS = [{ id: 'd20', label: 'catalan-like' }, { id: 'd20-icosahedron', label: 'icosahedron' }];
const D120_VERSIONS = [{ id: 'd120', label: 'catalan-like' }, { id: 'd120-disdyakis', label: 'disdyakis triacontahedron' }];
const D6_VERSIONS = [{ id: 'd6', label: 'numbered' }, { id: 'd6-classic', label: 'classic' }];
const CALENDAR_VERSIONS = [{ id: 'calendar-d365', label: 'd365' }, { id: 'calendar-d366', label: 'd366 (leap year)' }];
const CARD_VERSIONS = [{ id: 'playing-cards', label: 'standard' }, { id: 'playing-cards-deck', label: 'deck' }];

const STATIC = [
  ...NUMBER.map(n => ({ id: 'd' + n, name: 'd' + n, n, group: 'number', file: `stl/d${n}.stl`, ...INVERTED_WHITE, ...([6, 7, 10, 30].includes(n) ? { ver: 2 } : [15, 16, 17, 18, 20, 21].includes(n) ? { ver: 3 } : {}) })),   // v2: re-oriented numbers (d6 squares, d7 rectangles, d10 kites), d30 new dots; v3: new octahedral Catalan-like shapes (d14-d21)
  // d6 has a second version with pips (dice/d6-classic.stl, made by make_d6_classic.py)
  // d20 has the icosahedron as a second version (dice/d20-icosahedron.stl, the earlier d20)
  { id: 'd20-icosahedron', name: 'd20', n: 20, group: 'number', file: 'dice/d20-icosahedron.stl', ...INVERTED_WHITE, variants: D20_VERSIONS, hidden: true },
  // d120 has the Catalan disdyakis triacontahedron as a second version (dice/d120-disdyakis.stl, made by make_die_oct.py)
  { id: 'd120-disdyakis', name: 'd120', n: 120, group: 'number', file: 'dice/d120-disdyakis.stl', ...INVERTED_WHITE, variants: D120_VERSIONS, hidden: true },
  { id: 'd6-classic', name: 'd6', n: 6, group: 'number', file: 'dice/d6-classic.stl', ...INVERTED_WHITE, hlMode: 'engraving', variants: D6_VERSIONS, hidden: true },   // only the pips light up
  // miscellaneous dice, in display order
  { id: 'equal-earth', name: 'Equal Earth', group: 'misc', type: 'globe', file: 'dice/equal-earth/data/globe.json', root: 'dice/equal-earth/', outer: '#ffffff', inner: '#ffffff', hl: '#ffffff' },
  // two versions: every throw 1/52 ("standard"), or dealt from a deck without putting cards back ("deck")
  { id: 'playing-cards', name: 'playing-cards', group: 'misc', type: 'glb', file: 'dice/cards/d52_suits.glb', outer: '#ffffff', inner: '#ffffff', hl: '#ffc94d', hlMode: 'flat', variants: CARD_VERSIONS, disclaimer: 'cards' },
  { id: 'playing-cards-deck', name: 'playing-cards', group: 'misc', type: 'glb', file: 'dice/cards/d52_suits.glb', outer: '#ffffff', inner: '#ffffff', hl: '#ffc94d', hlMode: 'flat', variants: CARD_VERSIONS,
    deal: true, labels: 'playing-cards', hidden: true, disclaimer: 'cards' },
  // roulette: red/black/green faces (per face, from labels/<id>.json), white engraved numbers in wheel order
  { id: 'roulette-d37', name: 'roulette', group: 'misc', file: 'dice/roulette-d37.stl', outer: '#181818', inner: '#ffffff', hl: '#ffc94d',
    colours: 'labels/roulette-d37.json', hlMode: 'engraving', variants: ROULETTE_VERSIONS, thumb: '0', ver: 4, disclaimer: 'roulette' },   // v3: 0 on a rhombus, thumbnail shows it
  { id: 'roulette-d38', name: 'roulette', group: 'misc', file: 'dice/roulette-d38.stl', outer: '#181818', inner: '#ffffff', hl: '#ffc94d',
    colours: 'labels/roulette-d38.json', hlMode: 'engraving', variants: ROULETTE_VERSIONS, hidden: true, disclaimer: 'roulette' },
  { id: '2d6-in-one', name: '2d6-in-one', group: 'misc', file: 'dice/2d6-in-one.stl', ...INVERTED_WHITE, mode: 'rest-on-face' },
  { id: 'passwordhedron', name: 'password-generator', group: 'misc', file: 'dice/passwordhedron.stl', ...STANDARD_BLACK },
  { id: 'daxie-numerals', name: 'dàxiě-numerals d66', group: 'misc', file: 'dice/dàxiě-numerals.stl', outer: '#e8112d', inner: '#ffd21a', hl: '#ff8a8a' },
  // tarot d22, Major Arcana: public-domain card pictures on the faces (roulette_dice/tarot_die.py)
  { id: 'tarot-rws', name: 'tarot', group: 'misc', type: 'glb', file: 'dice/tarot/tarot-rws.glb', outer: '#ffffff', inner: '#ffffff', hl: '#ffc94d', hlMode: 'flat' },
  // calendar: one date per face (roulette_dice/calendar_die.py); d365 like the number d365, d366 with Feb. 29
  { id: 'calendar-d365', name: 'calendar', group: 'misc', file: 'dice/calendar-d365.stl', ...INVERTED_WHITE, variants: CALENDAR_VERSIONS },
  { id: 'calendar-d366', name: 'calendar', group: 'misc', file: 'dice/calendar-d366.stl', ...INVERTED_WHITE, variants: CALENDAR_VERSIONS, hidden: true },
];

// full catalogue (static entries + letter dice found in the alphabet folder)
export async function loadCatalogue() {
  const dice = [...STATIC];
  dice.find(d => d.id === 'd6').variants = D6_VERSIONS;
  dice.find(d => d.id === 'd20').variants = D20_VERSIONS;
  dice.find(d => d.id === 'd120').variants = D120_VERSIONS;
  let files = [];
  try { files = await (await fetch('alpha/index.json')).json(); } catch { /* folder not served */ }
  const families = new Map();
  for (const f of files) {
    const m = f.match(/^d(\d+)_(.+?)(?: \((.+)\))?\.(stl|glb)$/i);
    if (!m) continue;
    const alphabet = m[2].replace(/_/g, ' '), key = alphabet.toLowerCase();
    const d = letterDie('alpha-' + f.replace(/\.\w+$/, '').replace(/[^\w-]+/g, '-'), alphabet, 'alpha/' + f, alphabet);
    d.version = m[3] || null; d.faces = +m[1];
    if (!families.has(key)) families.set(key, []);
    families.get(key).push(d);
  }
  for (const [key, list] of families) {
    if (list.length > 1) {
      // label every version: its "(...)" text, or its face count, or "standard"
      const sameN = list.every(d => d.faces === list[0].faces);
      for (const d of list) d.label = d.version || (sameN ? 'standard' : 'd' + d.faces);
      const want = DEFAULT_VERSION[key];
      const def = list.find(d => d.label === want) || list.find(d => !d.version) || list[0];
      list.sort((a, b) => (b === def) - (a === def));
      // versions without a real name ("(alternative)", "(alt 2)" or none) are simply numbered, default first;
      // named versions (Georgian scripts) and different face counts (Armenian d38/d36) keep their labels
      if (sameN && list.every(d => !d.version || /^alt(ernative)?\s*\d*$/i.test(d.version)))
        list.forEach((d, i) => { d.label = 'version ' + (i + 1); });
      const variants = list.map(d => ({ id: d.id, label: d.label }));
      for (const d of list) { d.variants = variants; d.hidden = d !== def; }
    }
    for (const d of list) colourLetterDie(d, d.name);
    dice.push(...list);
  }
  const letters = dice.filter(d => d.group === 'letter').sort((a, b) => a.name.localeCompare(b.name));
  return [...dice.filter(d => d.group === 'number'), ...letters, ...dice.filter(d => d.group === 'misc')];
}
