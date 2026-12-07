import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  getAllPokemonIndex,
  getPokemonIdsByType,
  getPokemonCardData,
  getCachedFrenchName,
} from '../api/pokemonApi';
import { GENERATIONS, PAGE_SIZE, normalizeText } from '../data/pokemonConstants';

export function usePokemonCatalog() {
  const [index, setIndex] = useState([]);
  const [indexLoading, setIndexLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedGen, setSelectedGen] = useState('all');
  const [selectedForm, setSelectedForm] = useState('all');
  const [page, setPage] = useState(1);
  const [reloadTick, setReloadTick] = useState(0);

  const [typeIdSet, setTypeIdSet] = useState(null);
  const [typeLoading, setTypeLoading] = useState(false);

  const [pageItems, setPageItems] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIndexLoading(true);
    setError(null);

    getAllPokemonIndex()
      .then((list) => {
        if (!cancelled) {
          setIndex(list);
          setIndexLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Impossible de contacter PokéAPI. Vérifie ta connexion et réessaie.');
          setIndexLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  useEffect(() => {
    let cancelled = false;
    if (selectedTypes.length === 0) {
      setTypeIdSet(null);
      setTypeLoading(false);
      return undefined;
    }

    setTypeLoading(true);
    Promise.all(selectedTypes.map((typeKey) => getPokemonIdsByType(typeKey)))
      .then((sets) => {
        if (!cancelled) {
          const validSets = sets.filter(Boolean);
          if (validSets.length === 0) {
            setTypeIdSet(null);
          } else {
            const [first, ...rest] = validSets;
            const intersected = new Set(
              Array.from(first).filter((id) => rest.every((s) => s.has(id)))
            );
            setTypeIdSet(intersected);
          }
          setTypeLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Erreur lors du filtrage par type.');
          setTypeLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedTypes]);

  const filteredList = useMemo(() => {
    const gen = GENERATIONS.find((g) => g.id === selectedGen) || GENERATIONS[0];
    const query = normalizeText(search).replace(/^#/, '');

    return index.filter((item) => {
      if (selectedForm === 'standard' && item.formCategory !== 'standard') return false;
      if (selectedForm === 'special' && item.formCategory === 'standard') return false;
      if (
        selectedForm !== 'all' &&
        selectedForm !== 'standard' &&
        selectedForm !== 'special' &&
        item.formCategory !== selectedForm
      ) {
        return false;
      }

      if (selectedGen !== 'all') {
        if (item.speciesId < gen.start || item.speciesId > gen.end) return false;
      }

      if (typeIdSet && !typeIdSet.has(item.id)) return false;

      if (!query) return true;

      const speciesStr = String(item.speciesId);
      const paddedSpecies = speciesStr.padStart(3, '0');
      const idStr = String(item.id);
      if (speciesStr === query || paddedSpecies.includes(query) || idStr === query) {
        return true;
      }

      if (normalizeText(item.nameEn).includes(query)) return true;

      const cachedFr = getCachedFrenchName(item.speciesId);
      if (cachedFr && normalizeText(cachedFr).includes(query)) return true;

      return false;
    });
  }, [index, selectedForm, selectedGen, typeIdSet, search]);

  const totalResults = filteredList.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    if (page !== safePage) {
      setPage(safePage);
    }
  }, [page, safePage]);

  const currentSlice = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredList.slice(start, start + PAGE_SIZE);
  }, [filteredList, safePage]);

  useEffect(() => {
    let cancelled = false;

    if (indexLoading || typeLoading) return undefined;

    if (currentSlice.length === 0) {
      setPageItems([]);
      setPageLoading(false);
      return undefined;
    }

    setPageLoading(true);
    setError(null);

    Promise.all(currentSlice.map((entry) => getPokemonCardData(entry.id)))
      .then((cards) => {
        if (!cancelled) {
          setPageItems(cards);
          setPageLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Impossible de charger les Pokémon de cette page.');
          setPageLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentSlice, indexLoading, typeLoading, reloadTick]);

  const updateSearch = useCallback((value) => {
    setSearch(value);
    setPage(1);
  }, []);

  const toggleType = useCallback((typeKey) => {
    if (typeKey === 'all') {
      setSelectedTypes([]);
      setPage(1);
      return;
    }
    setSelectedTypes((prev) => {
      if (prev.includes(typeKey)) {
        return prev.filter((t) => t !== typeKey);
      }
      if (prev.length >= 2) {
        return prev;
      }
      return [...prev, typeKey];
    });
    setPage(1);
  }, []);

  const updateGen = useCallback((genId) => {
    setSelectedGen(genId);
    setPage(1);
  }, []);

  const updateForm = useCallback((formId) => {
    setSelectedForm(formId);
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setSearch('');
    setSelectedTypes([]);
    setSelectedGen('all');
    setSelectedForm('all');
    setPage(1);
  }, []);

  const retry = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  return {
    items: pageItems,
    loading: indexLoading || typeLoading || pageLoading,
    error,
    search,
    selectedTypes,
    selectedGen,
    selectedForm,
    page: safePage,
    totalPages,
    totalResults,
    hasActiveFilters: Boolean(
      search.trim() ||
        selectedTypes.length > 0 ||
        selectedGen !== 'all' ||
        selectedForm !== 'all'
    ),
    setSearch: updateSearch,
    toggleType,
    setSelectedGen: updateGen,
    setSelectedForm: updateForm,
    setPage,
    resetFilters,
    retry,
  };
}
