import React from 'react';
import { Link } from 'react-router-dom';
import TypeBadge from '../TypeBadge/TypeBadge';
import { useTeam } from '../../context/TeamContext';
import {
  FORM_CATEGORY_BADGES,
  TYPE_META,
  formatPokemonId,
} from '../../data/pokemonConstants';

export default function Pokemon({ pokemon, isAboveFold = false }) {
  const { isInTeam, toggleTeam, isFull } = useTeam();

  const primaryType = pokemon.types[0] || 'normal';
  const typeMeta = TYPE_META[primaryType] || TYPE_META.normal;
  const inTeam = isInTeam(pokemon.id);
  const disabled = !inTeam && isFull;
  const formTag =
    pokemon.formCategory && pokemon.formCategory !== 'standard'
      ? FORM_CATEGORY_BADGES[pokemon.formCategory]
      : null;

  return (
    <li
      className="pokemon-card"
      style={{
        backgroundImage: `linear-gradient(180deg, ${typeMeta.tint} 0%, transparent 56%)`,
      }}
    >
      <button
        type="button"
        className={`card-team-btn${inTeam ? ' in-team' : ''}`}
        onClick={() => toggleTeam(pokemon)}
        disabled={disabled}
        aria-pressed={inTeam}
        aria-label={
          inTeam
            ? `Retirer ${pokemon.nameFr} de mon équipe`
            : disabled
            ? `Équipe complète, impossible d'ajouter ${pokemon.nameFr}`
            : `Ajouter ${pokemon.nameFr} à mon équipe`
        }
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill={inTeam ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </button>

      <Link to={`/pokemon/${pokemon.id}`} className="pokemon-card-link">
        <div className="pokemon-card-top">
          <div className="pokemon-card-meta">
            <span className="pokemon-number">
              {formatPokemonId(pokemon.speciesId || pokemon.id)}
            </span>
            {formTag && <span className="form-tag">{formTag}</span>}
          </div>
        </div>

        <div className="pokemon-artwork-wrap">
          <img
            src={pokemon.artwork}
            alt={pokemon.nameFr}
            width="136"
            height="136"
            loading={isAboveFold ? undefined : 'lazy'}
            className="pokemon-artwork"
          />
        </div>

        <h2 className="pokemon-name">{pokemon.nameFr}</h2>

        <div className="pokemon-types">
          {pokemon.types.map((typeKey) => (
            <TypeBadge key={typeKey} typeKey={typeKey} size="sm" />
          ))}
        </div>
      </Link>
    </li>
  );
}
