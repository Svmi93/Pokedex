import { api } from './config';
import {
  MAX_STANDARD_POKEMON_ID,
  STAT_LABELS,
  classifyFormCategory,
  extractIdFromUrl,
  formatFormShortLabel,
  formatFrenchPokemonTitle,
  formatSlug,
  getArtworkUrl,
} from '../data/pokemonConstants';

let allPokemonIndexCache = null;
const pokemonCache = new Map();
const speciesCache = new Map();
const typeIdsCache = new Map();
const evolutionChainCache = new Map();

function cleanFlavorText(text) {
  return String(text || '')
    .replace(/[\f\n\r]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function getFrenchBaseName(speciesData, fallbackEn) {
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

  for (const entry of rawEntries) {
    if (entry.id <= MAX_STANDARD_POKEMON_ID) {
      exactMap.set(entry.nameEn, entry.id);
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

      return {
        ...entry,
        speciesId,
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
  const species = await fetchRawSpecies(speciesId);

  const speciesSlug = species?.name || pokemon.species?.name || pokemon.name;
  const baseNameFr = getFrenchBaseName(species, speciesSlug);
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
        const sp = await fetchRawSpecies(stage.id);
        return {
          ...stage,
          nameFr: getFrenchBaseName(sp, stage.nameEn),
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

export async function getPokemonDetails(id) {
  const numericId = Number(id);
  const pokemon = await fetchRawPokemon(numericId);
  const speciesId = extractIdFromUrl(pokemon.species?.url) || numericId;
  const species = await fetchRawSpecies(speciesId);

  const evolutions = await fetchEvolutionChain(species?.evolution_chain?.url);

  const speciesSlug = species?.name || pokemon.species?.name || pokemon.name;
  const baseNameFr = getFrenchBaseName(species, speciesSlug);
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
    abilities: pokemon.abilities.map((a) => ({
      name: formatSlug(a.ability.name),
      isHidden: a.is_hidden,
    })),
    moves: pokemon.moves.slice(0, 24).map((m) => formatSlug(m.move.name)),
    cry: pokemon.cries?.latest || pokemon.cries?.legacy || null,
    evolutions,
    varieties,
  };
}
