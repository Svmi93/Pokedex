export const MAX_STANDARD_POKEMON_ID = 1025;
export const MAX_POKEMON_ID = MAX_STANDARD_POKEMON_ID;
export const PAGE_SIZE = 48;
export const MAX_TEAM_SIZE = 6;

export const TYPE_META = {
  normal: { fr: 'Normal', color: '#9099A1', text: '#ffffff', tint: 'rgba(144, 153, 161, 0.14)' },
  fire: { fr: 'Feu', color: '#FF9C54', text: '#18181b', tint: 'rgba(255, 156, 84, 0.16)' },
  water: { fr: 'Eau', color: '#4D90D5', text: '#ffffff', tint: 'rgba(77, 144, 213, 0.16)' },
  electric: { fr: 'Électrik', color: '#F3D23B', text: '#18181b', tint: 'rgba(243, 210, 59, 0.18)' },
  grass: { fr: 'Plante', color: '#63BB5B', text: '#111827', tint: 'rgba(99, 187, 91, 0.16)' },
  ice: { fr: 'Glace', color: '#74CEC0', text: '#111827', tint: 'rgba(116, 206, 192, 0.18)' },
  fighting: { fr: 'Combat', color: '#CE4069', text: '#ffffff', tint: 'rgba(206, 64, 105, 0.16)' },
  poison: { fr: 'Poison', color: '#AB6AC8', text: '#ffffff', tint: 'rgba(171, 106, 200, 0.16)' },
  ground: { fr: 'Sol', color: '#D97746', text: '#ffffff', tint: 'rgba(217, 119, 70, 0.16)' },
  flying: { fr: 'Vol', color: '#8FA8DD', text: '#111827', tint: 'rgba(143, 168, 221, 0.16)' },
  psychic: { fr: 'Psy', color: '#F97176', text: '#111827', tint: 'rgba(249, 113, 118, 0.16)' },
  bug: { fr: 'Insecte', color: '#90C12C', text: '#111827', tint: 'rgba(144, 193, 44, 0.16)' },
  rock: { fr: 'Roche', color: '#C7B78B', text: '#18181b', tint: 'rgba(199, 183, 139, 0.18)' },
  ghost: { fr: 'Spectre', color: '#5269AC', text: '#ffffff', tint: 'rgba(82, 105, 172, 0.16)' },
  dragon: { fr: 'Dragon', color: '#0A6DC4', text: '#ffffff', tint: 'rgba(10, 109, 196, 0.16)' },
  dark: { fr: 'Ténèbres', color: '#5A5366', text: '#ffffff', tint: 'rgba(90, 83, 102, 0.18)' },
  steel: { fr: 'Acier', color: '#5A8EA1', text: '#ffffff', tint: 'rgba(90, 142, 161, 0.16)' },
  fairy: { fr: 'Fée', color: '#EC8FE6', text: '#18181b', tint: 'rgba(236, 143, 230, 0.16)' },
};

export const TYPE_LIST = Object.entries(TYPE_META).map(([key, meta]) => ({
  key,
  ...meta,
}));

export const GENERATIONS = [
  { id: 'all', label: 'Toutes générations', start: 1, end: MAX_STANDARD_POKEMON_ID },
  { id: 'gen1', label: 'Gen 1 · Kanto', start: 1, end: 151 },
  { id: 'gen2', label: 'Gen 2 · Johto', start: 152, end: 251 },
  { id: 'gen3', label: 'Gen 3 · Hoenn', start: 252, end: 386 },
  { id: 'gen4', label: 'Gen 4 · Sinnoh', start: 387, end: 493 },
  { id: 'gen5', label: 'Gen 5 · Unys', start: 494, end: 649 },
  { id: 'gen6', label: 'Gen 6 · Kalos', start: 650, end: 721 },
  { id: 'gen7', label: 'Gen 7 · Alola', start: 722, end: 809 },
  { id: 'gen8', label: 'Gen 8 · Galar', start: 810, end: 905 },
  { id: 'gen9', label: 'Gen 9 · Paldea', start: 906, end: MAX_STANDARD_POKEMON_ID },
];

export const FORM_FILTERS = [
  { id: 'all', label: 'Toutes les formes' },
  { id: 'standard', label: 'Formes classiques' },
  { id: 'special', label: 'Toutes formes spéciales' },
  { id: 'mega', label: 'Méga & Primo' },
  { id: 'gmax', label: 'Gigamax' },
  { id: 'alola', label: 'Alola' },
  { id: 'galar', label: 'Galar' },
  { id: 'hisui', label: 'Hisui' },
  { id: 'paldea', label: 'Paldea' },
  { id: 'other', label: 'Autres formes' },
];

export const FORM_CATEGORY_BADGES = {
  mega: 'Méga / Primo',
  gmax: 'Gigamax',
  alola: 'Alola',
  galar: 'Galar',
  hisui: 'Hisui',
  paldea: 'Paldea',
  other: 'Forme alt.',
};

export const STAT_LABELS = {
  hp: 'PV',
  attack: 'Attaque',
  defense: 'Défense',
  'special-attack': 'Atq. Spé.',
  'special-defense': 'Déf. Spé.',
  speed: 'Vitesse',
};

const FORM_SUFFIX_FR = {
  mega: 'Méga',
  'mega-x': 'Méga X',
  'mega-y': 'Méga Y',
  primal: 'Primo',
  gmax: 'Gigamax',
  alola: 'Alola',
  galar: 'Galar',
  hisui: 'Hisui',
  paldea: 'Paldea',
  'paldea-combat-breed': 'Paldea (Combat)',
  'paldea-blaze-breed': 'Paldea (Flamboyante)',
  'paldea-aqua-breed': 'Paldea (Aquatique)',
  attack: 'Attaque',
  defense: 'Défense',
  speed: 'Vitesse',
  origin: 'Origine',
  sky: 'Céleste',
  heat: 'Chaleur',
  wash: 'Lavage',
  frost: 'Froid',
  fan: 'Hélice',
  mow: 'Tonte',
  therian: 'Totémique',
  black: 'Noir',
  white: 'Blanc',
  resolute: 'Décidé',
  pirouette: 'Danse',
  blade: 'Assaut',
  unbound: 'Déchaîné',
  dusk: 'Crépuscule',
  dawn: 'Aurore',
  midnight: 'Nocturne',
  ultra: 'Ultra',
  '10': '10%',
  '50': '50%',
  complete: 'Parfait',
  crowned: 'Épée / Bouclier',
  eternamax: 'Infinimax',
  'rapid-strike': 'Mille Poings',
  'single-strike-gmax': 'Poing Final G-Max',
  'rapid-strike-gmax': 'Mille Poings G-Max',
  ice: 'Cavalier du Froid',
  shadow: 'Cavalier d’Effroi',
  bloodmoon: 'Lune Vermeille',
  'wellspring-mask': 'Masque du Puits',
  'hearthflame-mask': 'Masque du Fourneau',
  'cornerstone-mask': 'Masque de la Pierre',
  terastal: 'Téracristal',
  stellar: 'Stellaire',
  female: 'Femelle',
  male: 'Mâle',
  hero: 'Super',
  school: 'Banc',
  ash: 'Sacha',
  'low-key': 'Grave',
  'low-key-gmax': 'Grave G-Max',
  'amped-gmax': 'Aigüe G-Max',
  sunny: 'Solaire',
  rainy: 'Eau de Pluie',
  snowy: 'Blizzard',
  sandy: 'Sable',
  trash: 'Déchet',
  zen: 'Transe',
  'galar-zen': 'Galar (Transe)',
};

export function classifyFormCategory(id, nameEn) {
  if (Number(id) <= MAX_STANDARD_POKEMON_ID) return 'standard';
  const slug = String(nameEn || '').toLowerCase();
  if (/(^|-)mega($|-)/.test(slug) || /(^|-)primal($|-)/.test(slug)) return 'mega';
  if (/(^|-)gmax($|-)/.test(slug)) return 'gmax';
  if (/(^|-)alola($|-)/.test(slug)) return 'alola';
  if (/(^|-)galar($|-)/.test(slug)) return 'galar';
  if (/(^|-)hisui($|-)/.test(slug)) return 'hisui';
  if (/(^|-)paldea($|-)/.test(slug)) return 'paldea';
  return 'other';
}

export function formatFormShortLabel(pokemonSlug, speciesSlug, isDefault = false) {
  if (isDefault || pokemonSlug === speciesSlug) return 'Classique';
  const prefix = `${speciesSlug}-`;
  const suffix = pokemonSlug.startsWith(prefix)
    ? pokemonSlug.slice(prefix.length)
    : pokemonSlug;
  return FORM_SUFFIX_FR[suffix] || formatSlug(suffix);
}

export function formatFrenchPokemonTitle(baseNameFr, pokemonSlug, speciesSlug, isDefault = false) {
  if (isDefault || !pokemonSlug || !speciesSlug || pokemonSlug === speciesSlug) {
    return baseNameFr;
  }
  const prefix = `${speciesSlug}-`;
  const suffix = pokemonSlug.startsWith(prefix)
    ? pokemonSlug.slice(prefix.length)
    : '';

  if (!suffix) return baseNameFr;
  if (suffix === 'mega') return `Méga-${baseNameFr}`;
  if (suffix === 'mega-x') return `Méga-${baseNameFr} X`;
  if (suffix === 'mega-y') return `Méga-${baseNameFr} Y`;
  if (suffix === 'primal') return `Primo-${baseNameFr}`;
  if (suffix === 'gmax') return `${baseNameFr} Gigamax`;
  if (suffix === 'alola') return `${baseNameFr} d'Alola`;
  if (suffix === 'galar') return `${baseNameFr} de Galar`;
  if (suffix === 'hisui') return `${baseNameFr} de Hisui`;
  if (suffix === 'paldea') return `${baseNameFr} de Paldea`;

  const shortLabel = FORM_SUFFIX_FR[suffix] || formatSlug(suffix);
  return `${baseNameFr} (${shortLabel})`;
}

export function formatPokemonId(id) {
  return `#${String(id).padStart(3, '0')}`;
}

export function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getArtworkUrl(id, shiny = false) {
  return shiny
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`
    : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

export function getStatColor(value) {
  if (value >= 110) return '#22c55e';
  if (value >= 80) return '#84cc16';
  if (value >= 55) return '#f59e0b';
  return '#ef4444';
}

export function extractIdFromUrl(url) {
  const match = String(url || '').match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : null;
}

export function formatSlug(slug) {
  return String(slug || '')
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}
