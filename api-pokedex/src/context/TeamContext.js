import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { MAX_TEAM_SIZE } from '../data/pokemonConstants';

const STORAGE_KEY = 'pokedex_team_v1';
const TeamContext = createContext(null);

function loadTeam() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_TEAM_SIZE) : [];
  } catch {
    return [];
  }
}

export function TeamProvider({ children }) {
  const [team, setTeam] = useState(loadTeam);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(team));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [team]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY) {
        setTeam(loadTeam());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const isInTeam = useCallback(
    (id) => team.some((member) => member.id === Number(id)),
    [team]
  );

  const toggleTeam = useCallback((pokemon) => {
    setTeam((prev) => {
      const exists = prev.some((m) => m.id === pokemon.id);
      if (exists) {
        setAnnouncement(`${pokemon.nameFr} a été retiré de ton équipe.`);
        return prev.filter((m) => m.id !== pokemon.id);
      }
      if (prev.length >= MAX_TEAM_SIZE) {
        setAnnouncement(`Équipe complète (${MAX_TEAM_SIZE} Pokémon maximum).`);
        return prev;
      }
      setAnnouncement(`${pokemon.nameFr} a rejoint ton équipe.`);
      return [
        ...prev,
        {
          id: pokemon.id,
          speciesId: pokemon.speciesId || pokemon.id,
          nameFr: pokemon.nameFr,
          nameEn: pokemon.nameEn,
          artwork: pokemon.artwork,
          types: pokemon.types,
        },
      ];
    });
  }, []);

  const removeFromTeam = useCallback((id) => {
    setTeam((prev) => {
      const target = prev.find((m) => m.id === Number(id));
      if (target) {
        setAnnouncement(`${target.nameFr} a été retiré de ton équipe.`);
      }
      return prev.filter((m) => m.id !== Number(id));
    });
  }, []);

  const clearTeam = useCallback(() => {
    setTeam([]);
    setAnnouncement("L'équipe a été vidée.");
  }, []);

  const value = useMemo(
    () => ({
      team,
      maxSize: MAX_TEAM_SIZE,
      isFull: team.length >= MAX_TEAM_SIZE,
      isInTeam,
      toggleTeam,
      removeFromTeam,
      clearTeam,
      announcement,
    }),
    [team, isInTeam, toggleTeam, removeFromTeam, clearTeam, announcement]
  );

  return <TeamContext.Provider value={value}>{children}</TeamContext.Provider>;
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) {
    throw new Error('useTeam must be used inside TeamProvider');
  }
  return ctx;
}
