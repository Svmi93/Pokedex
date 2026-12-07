import { api } from './config';
import frenchNames from '../data/frenchNames.json';
import {
  MAX_STANDARD_POKEMON_ID,
  STAT_LABELS,
  classifyFormCategory,
  extractIdFromUrl,
  formatFormShortLabel,
  formatFrenchPokemonTitle,
  formatSlug,
  getArtworkUrl,
  normalizeText,
} from '../data/pokemonConstants';

let allPokemonIndexCache = null;
const pokemonCache = new Map();
const speciesCache = new Map();
const typeIdsCache = new Map();
const evolutionChainCache = new Map();
const abilityCache = new Map();
const moveCache = new Map();

const DAMAGE_CLASS_FR = {
  physical: 'Physique',
  special: 'Spéciale',
  status: 'Statut',
};

function cleanFlavorText(text) {
  return String(text || '')
    .replace(/[\f\n\r]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function getFrenchBaseName(speciesId, speciesData, fallbackEn) {
  if (speciesId && frenchNames[speciesId]) {
    return frenchNames[speciesId];
  }
  const entry = speciesData?.names?.find((n) => n.language?.name === 'fr');
  return entry?.name || formatSlug(fallbackEn);
}

function getFrenchGenus(speciesData) {
  const fr = speciesData?.genera?.find((g) => g.language?.name === 'fr');
  if (fr?.genus) return fr.genus;
  const en = speciesData?.genera?.find((g) => g.language?.name === 'en');
  return en?.genus || '';
}

function getFrenchDescription(speciesData) {
  const entries = speciesData?.flavor_text_entries || [];
  const frEntries = entries.filter((e) => e.language?.name === 'fr');
  if (frEntries.length > 0) {
    return cleanFlavorText(frEntries[frEntries.length - 1].flavor_text);
  }
  const enEntry = entries.find((e) => e.language?.name === 'en');
  return enEntry ? cleanFlavorText(enEntry.flavor_text) : 'Aucune description disponible.';
}

function pickArtwork(sprites, id, shiny = false) {
  if (shiny) {
    return (
      sprites?.other?.['official-artwork']?.front_shiny ||
      sprites?.other?.home?.front_shiny ||
      sprites?.front_shiny ||
      sprites?.other?.['official-artwork']?.front_default ||
      sprites?.front_default ||
      getArtworkUrl(id, true)
    );
  }
  return (
    sprites?.other?.['official-artwork']?.front_default ||
    sprites?.other?.home?.front_default ||
    sprites?.front_default ||
    getArtworkUrl(id, false)
  );
}

function resolveSpeciesIdFromName(nameEn, exactMap, firstSegmentMap) {
  const parts = String(nameEn || '').split('-');
  for (let len = parts.length; len >= 1; len -= 1) {
    const candidate = parts.slice(0, len).join('-');
    if (exactMap.has(candidate)) {
      return exactMap.get(candidate);
    }
  }
  if (parts.length > 0 && firstSegmentMap.has(parts[0])) {
    return firstSegmentMap.get(parts[0]);
  }
  return null;
}

const FORM_SORT_ORDER = {
  standard: 0,
  mega: 1,
  gmax: 2,
  alola: 3,
  galar: 4,
  hisui: 5,
  paldea: 6,
  other: 7,
};

export async function getAllPokemonIndex() {
  if (allPokemonIndexCache) return allPokemonIndexCache;
  const { data } = await api.get('pokemon?limit=2000&offset=0');

  const rawEntries = data.results
    .map((item) => {
      const id = extractIdFromUrl(item.url);
      return id ? { id, nameEn: item.name, url: item.url } : null;
    })
    .filter(Boolean);

  const exactMap = new Map();
  const firstSegmentMap = new Map();
  const idToBaseSlug = new Map();

  for (const entry of rawEntries) {
    if (entry.id <= MAX_STANDARD_POKEMON_ID) {
      exactMap.set(entry.nameEn, entry.id);
      idToBaseSlug.set(entry.id, entry.nameEn);
      const firstSeg = entry.nameEn.split('-')[0];
      if (!firstSegmentMap.has(firstSeg)) {
        firstSegmentMap.set(firstSeg, entry.id);
      }
    }
  }

  allPokemonIndexCache = rawEntries
    .map((entry) => {
      const isStandard = entry.id <= MAX_STANDARD_POKEMON_ID;
      const speciesId = isStandard
        ? entry.id
        : resolveSpeciesIdFromName(entry.nameEn, exactMap, firstSegmentMap) || entry.id;
      const baseSlug = idToBaseSlug.get(speciesId) || entry.nameEn;
      const baseNameFr = frenchNames[speciesId] || formatSlug(baseSlug);
      const nameFr = formatFrenchPokemonTitle(baseNameFr, entry.nameEn, baseSlug, isStandard);
      const paddedSpecies = String(speciesId).padStart(3, '0');
      const searchText = normalizeText(
        `${speciesId} ${paddedSpecies} ${entry.id} ${nameFr} ${baseNameFr} ${entry.nameEn.replace(/-/g, ' ')}`
      );

      return {
        ...entry,
        speciesId,
        nameFr,
        searchText,
        formCategory: classifyFormCategory(entry.id, entry.nameEn),
      };
    })
    .sort((a, b) => {
      if (a.speciesId !== b.speciesId) return a.speciesId - b.speciesId;
      const orderA = FORM_SORT_ORDER[a.formCategory] ?? 99;
      const orderB = FORM_SORT_ORDER[b.formCategory] ?? 99;
      if (orderA !== orderB) return orderA - orderB;
      return a.id - b.id;
    });

  return allPokemonIndexCache;
}

export function getCachedFrenchName(speciesId) {
  if (frenchNames[speciesId]) return frenchNames[speciesId];
  const species = speciesCache.get(Number(speciesId));
  if (!species) return null;
  const entry = species.names?.find((n) => n.language?.name === 'fr');
  return entry?.name || null;
}

export async function getPokemonIdsByType(typeKey) {
  if (!typeKey || typeKey === 'all') return null;
  if (typeIdsCache.has(typeKey)) return typeIdsCache.get(typeKey);
  const { data } = await api.get(`type/${typeKey}`);
  const ids = new Set(
    data.pokemon
      .map((entry) => extractIdFromUrl(entry.pokemon?.url))
      .filter(Boolean)
  );
  typeIdsCache.set(typeKey, ids);
  return ids;
}

async function fetchRawPokemon(id) {
  const numericId = Number(id);
  if (pokemonCache.has(numericId)) return pokemonCache.get(numericId);
  const { data } = await api.get(`pokemon/${numericId}`);
  pokemonCache.set(numericId, data);
  return data;
}

async function fetchRawSpecies(speciesId) {
  const numericId = Number(speciesId);
  if (speciesCache.has(numericId)) return speciesCache.get(numericId);
  try {
    const { data } = await api.get(`pokemon-species/${numericId}`);
    speciesCache.set(numericId, data);
    return data;
  } catch {
    return null;
  }
}

export async function getPokemonCardData(id) {
  const numericId = Number(id);
  const pokemon = await fetchRawPokemon(numericId);
  const speciesId = extractIdFromUrl(pokemon.species?.url) || numericId;
  const speciesSlug = pokemon.species?.name || pokemon.name;

  const species = frenchNames[speciesId] ? null : await fetchRawSpecies(speciesId);
  const baseNameFr = getFrenchBaseName(speciesId, species, speciesSlug);
  const isDefault = Boolean(pokemon.is_default);
  const nameFr = formatFrenchPokemonTitle(baseNameFr, pokemon.name, speciesSlug, isDefault);

  return {
    id: pokemon.id,
    speciesId,
    nameEn: pokemon.name,
    nameFr,
    formCategory: classifyFormCategory(pokemon.id, pokemon.name),
    formLabel: isDefault ? null : formatFormShortLabel(pokemon.name, speciesSlug, isDefault),
    artwork: pickArtwork(pokemon.sprites, pokemon.id, false),
    types: pokemon.types.map((t) => t.type.name),
  };
}

function flattenEvolutionChain(node, list = []) {
  if (!node) return list;
  const id = extractIdFromUrl(node.species?.url);
  if (id && id <= MAX_STANDARD_POKEMON_ID) {
    const details = node.evolution_details?.[0];
    list.push({
      id,
      nameEn: node.species.name,
      minLevel: details?.min_level || null,
      trigger: details?.trigger?.name || null,
    });
  }
  if (Array.isArray(node.evolves_to)) {
    for (const child of node.evolves_to) {
      flattenEvolutionChain(child, list);
    }
  }
  return list;
}

async function fetchEvolutionChain(chainUrl) {
  if (!chainUrl) return [];
  if (evolutionChainCache.has(chainUrl)) return evolutionChainCache.get(chainUrl);
  try {
    const chainId = extractIdFromUrl(chainUrl);
    if (!chainId) return [];
    const { data } = await api.get(`evolution-chain/${chainId}`);
    const stages = flattenEvolutionChain(data.chain);
    const enriched = await Promise.all(
      stages.map(async (stage) => {
        const sp = frenchNames[stage.id] ? null : await fetchRawSpecies(stage.id);
        return {
          ...stage,
          nameFr: getFrenchBaseName(stage.id, sp, stage.nameEn),
          artwork: getArtworkUrl(stage.id, false),
        };
      })
    );
    evolutionChainCache.set(chainUrl, enriched);
    return enriched;
  } catch {
    return [];
  }
}

export async function getAbilityInfo(slug) {
  if (!slug) return null;
  if (abilityCache.has(slug)) return abilityCache.get(slug);
  try {
    const { data } = await api.get(`ability/${slug}`);
    const frName =
      data.names?.find((n) => n.language?.name === 'fr')?.name || formatSlug(slug);
    const frFlavors = (data.flavor_text_entries || []).filter(
      (e) => e.language?.name === 'fr'
    );
    const frEffect = (data.effect_entries || []).find(
      (e) => e.language?.name === 'fr'
    );
    const enFlavors = (data.flavor_text_entries || []).filter(
      (e) => e.language?.name === 'en'
    );
    const enEffect = (data.effect_entries || []).find(
      (e) => e.language?.name === 'en'
    );

    const rawDesc =
      (frFlavors.length > 0 && frFlavors[frFlavors.length - 1].flavor_text) ||
      frEffect?.short_effect ||
      frEffect?.effect ||
      (enFlavors.length > 0 && enFlavors[enFlavors.length - 1].flavor_text) ||
      enEffect?.short_effect ||
      'Aucune description disponible pour ce talent.';

    const info = {
      slug,
      nameFr: frName,
      descriptionFr: cleanFlavorText(rawDesc),
    };
    abilityCache.set(slug, info);
    return info;
  } catch {
    return {
      slug,
      nameFr: formatSlug(slug),
      descriptionFr: 'Description indisponible pour ce talent.',
    };
  }
}

export async function getMoveInfo(slug) {
  if (!slug) return null;
  if (moveCache.has(slug)) return moveCache.get(slug);
  try {
    const { data } = await api.get(`move/${slug}`);
    const frName =
      data.names?.find((n) => n.language?.name === 'fr')?.name || formatSlug(slug);
    const frFlavors = (data.flavor_text_entries || []).filter(
      (e) => e.language?.name === 'fr'
    );
    const enFlavors = (data.flavor_text_entries || []).filter(
      (e) => e.language?.name === 'en'
    );
    const enEffect = (data.effect_entries || []).find(
      (e) => e.language?.name === 'en'
    );

    const rawDesc =
      (frFlavors.length > 0 && frFlavors[frFlavors.length - 1].flavor_text) ||
      (enFlavors.length > 0 && enFlavors[enFlavors.length - 1].flavor_text) ||
      enEffect?.short_effect ||
      'Aucune description disponible pour cette technique.';

    const info = {
      slug,
      nameFr: frName,
      descriptionFr: cleanFlavorText(rawDesc),
      type: data.type?.name || 'normal',
      damageClass: DAMAGE_CLASS_FR[data.damage_class?.name] || 'Statut',
      power: data.power,
      accuracy: data.accuracy,
      pp: data.pp,
    };
    moveCache.set(slug, info);
    return info;
  } catch {
    return {
      slug,
      nameFr: formatSlug(slug),
      descriptionFr: 'Description indisponible pour cette technique.',
      type: 'normal',
      damageClass: '—',
      power: null,
      accuracy: null,
      pp: null,
    };
  }
}

export async function getMovesInfoBatch(slugs = []) {
  return Promise.all(slugs.map((slug) => getMoveInfo(slug)));
}

export async function getPokemonDetails(id) {
  const numericId = Number(id);
  const pokemon = await fetchRawPokemon(numericId);
  const speciesId = extractIdFromUrl(pokemon.species?.url) || numericId;
  const species = await fetchRawSpecies(speciesId);

  const [evolutions, abilities] = await Promise.all([
    fetchEvolutionChain(species?.evolution_chain?.url),
    Promise.all(
      pokemon.abilities.map(async (a) => {
        const info = await getAbilityInfo(a.ability.name);
        return {
          slug: a.ability.name,
          nameFr: info?.nameFr || formatSlug(a.ability.name),
          descriptionFr: info?.descriptionFr || '',
          isHidden: a.is_hidden,
        };
      })
    ),
  ]);

  const speciesSlug = species?.name || pokemon.species?.name || pokemon.name;
  const baseNameFr = getFrenchBaseName(speciesId, species, speciesSlug);
  const isDefault = Boolean(pokemon.is_default);
  const nameFr = formatFrenchPokemonTitle(baseNameFr, pokemon.name, speciesSlug, isDefault);

  const varieties = (species?.varieties || [])
    .map((entry) => {
      const varietyId = extractIdFromUrl(entry.pokemon?.url);
      if (!varietyId) return null;
      const slug = entry.pokemon.name;
      return {
        id: varietyId,
        nameEn: slug,
        isDefault: Boolean(entry.is_default),
        labelFr: formatFormShortLabel(slug, speciesSlug, Boolean(entry.is_default)),
        fullNameFr: formatFrenchPokemonTitle(
          baseNameFr,
          slug,
          speciesSlug,
          Boolean(entry.is_default)
        ),
        artwork: getArtworkUrl(varietyId, false),
      };
    })
    .filter(Boolean);

  const stats = pokemon.stats.map((s) => ({
    key: s.stat.name,
    label: STAT_LABELS[s.stat.name] || formatSlug(s.stat.name),
    value: s.base_stat,
  }));

  const totalStats = stats.reduce((sum, s) => sum + s.value, 0);

  return {
    id: pokemon.id,
    speciesId,
    nameEn: pokemon.name,
    nameFr,
    baseNameFr,
    formCategory: classifyFormCategory(pokemon.id, pokemon.name),
    formLabel: isDefault ? null : formatFormShortLabel(pokemon.name, speciesSlug, isDefault),
    genusFr: getFrenchGenus(species),
    descriptionFr: getFrenchDescription(species),
    artwork: pickArtwork(pokemon.sprites, pokemon.id, false),
    artworkShiny: pickArtwork(pokemon.sprites, pokemon.id, true),
    types: pokemon.types.map((t) => t.type.name),
    heightMeters: (pokemon.height / 10).toFixed(1),
    weightKg: (pokemon.weight / 10).toFixed(1),
    stats,
    totalStats,
    abilities,
    moves: pokemon.moves.slice(0, 24).map((m) => ({
      slug: m.move.name,
      nameFr: moveCache.get(m.move.name)?.nameFr || formatSlug(m.move.name),
    })),
    cry: pokemon.cries?.latest || pokemon.cries?.legacy || null,
    evolutions,
    varieties,
  };
}
