import { TYPE_LIST } from './pokemonConstants';

// Attacking type -> { defendingType: multiplier } (Gen 6–9 standard chart)
const OFFENSIVE_CHART = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass: {
    fire: 0.5,
    water: 2,
    grass: 0.5,
    poison: 0.5,
    ground: 2,
    flying: 0.5,
    bug: 0.5,
    rock: 2,
    dragon: 0.5,
    steel: 0.5,
  },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: {
    normal: 2,
    ice: 2,
    poison: 0.5,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    rock: 2,
    ghost: 0,
    dark: 2,
    steel: 2,
    fairy: 0.5,
  },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: {
    fire: 2,
    electric: 2,
    grass: 0.5,
    poison: 2,
    flying: 0,
    bug: 0.5,
    rock: 2,
    steel: 2,
  },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: {
    fire: 0.5,
    grass: 2,
    fighting: 0.5,
    poison: 0.5,
    flying: 0.5,
    psychic: 2,
    ghost: 0.5,
    dark: 2,
    steel: 0.5,
    fairy: 0.5,
  },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

export function getDamageMultiplier(attackingType, defendingTypes = []) {
  const row = OFFENSIVE_CHART[attackingType] || {};
  return defendingTypes.reduce((acc, defType) => {
    const mod = row[defType] !== undefined ? row[defType] : 1;
    return acc * mod;
  }, 1);
}

export function formatMultiplier(mult) {
  if (mult === 0) return '×0';
  if (mult === 0.25) return '×¼';
  if (mult === 0.5) return '×½';
  return `×${mult}`;
}

export function getDefensiveMatchups(defendingTypes = []) {
  const weaknesses = [];
  const resistances = [];
  const immunities = [];

  for (const { key: atkType } of TYPE_LIST) {
    const mult = getDamageMultiplier(atkType, defendingTypes);
    if (mult === 0) {
      immunities.push({ type: atkType, multiplier: 0 });
    } else if (mult > 1) {
      weaknesses.push({ type: atkType, multiplier: mult });
    } else if (mult < 1) {
      resistances.push({ type: atkType, multiplier: mult });
    }
  }

  weaknesses.sort((a, b) => b.multiplier - a.multiplier);
  resistances.sort((a, b) => a.multiplier - b.multiplier);

  return { weaknesses, resistances, immunities };
}

export function analyzeTeamDefenses(team = []) {
  if (!team.length) {
    return { majorWeaknesses: [], strongResistances: [], breakdown: [] };
  }

  const breakdown = TYPE_LIST.map(({ key: atkType }) => {
    let weak = 0;
    let quadWeak = 0;
    let resist = 0;
    let immune = 0;

    for (const member of team) {
      const mult = getDamageMultiplier(atkType, member.types || []);
      if (mult === 0) {
        immune += 1;
      } else if (mult >= 4) {
        weak += 1;
        quadWeak += 1;
      } else if (mult > 1) {
        weak += 1;
      } else if (mult < 1) {
        resist += 1;
      }
    }

    return {
      type: atkType,
      weak,
      quadWeak,
      resist,
      immune,
      score: resist + immune * 1.5 - (weak + quadWeak * 0.5),
    };
  });

  const majorWeaknesses = breakdown
    .filter((entry) => entry.weak >= 2 || (entry.weak >= 1 && entry.resist === 0 && entry.immune === 0))
    .sort((a, b) => b.weak - a.weak || b.quadWeak - a.quadWeak || a.score - b.score);

  const strongResistances = breakdown
    .filter((entry) => entry.resist + entry.immune >= 2 && entry.weak === 0)
    .sort((a, b) => b.resist + b.immune - (a.resist + a.immune));

  return { majorWeaknesses, strongResistances, breakdown };
}
