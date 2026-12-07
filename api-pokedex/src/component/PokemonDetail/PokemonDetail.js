import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPokemonDetails } from '../../api/pokemonApi';
import TypeBadge from '../TypeBadge/TypeBadge';
import { useTeam } from '../../context/TeamContext';
import {
  MAX_STANDARD_POKEMON_ID,
  TYPE_META,
  formatPokemonId,
  getStatColor,
} from '../../data/pokemonConstants';

export default function PokemonDetail() {
  const { id } = useParams();
  const numericId = Number(id);

  const [pokemon, setPokemon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isShiny, setIsShiny] = useState(false);
  const [isPlayingCry, setIsPlayingCry] = useState(false);
  const audioRef = useRef(null);

  const { isInTeam, toggleTeam, isFull, maxSize } = useTeam();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setIsShiny(false);
    setIsPlayingCry(false);

    if (!Number.isInteger(numericId) || numericId < 1) {
      setError('Numéro de Pokémon invalide.');
      setLoading(false);
      return undefined;
    }

    getPokemonDetails(numericId)
      .then((data) => {
        if (!cancelled) {
          setPokemon(data);
          document.title = `${data.nameFr} ${formatPokemonId(data.speciesId)} | Pokédex`;
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Impossible de charger la fiche de ce Pokémon.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [numericId]);

  const handlePlayCry = () => {
    if (!pokemon?.cry) return;
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(pokemon.cry);
    audio.volume = 0.45;
    audioRef.current = audio;
    setIsPlayingCry(true);
    audio.addEventListener('ended', () => setIsPlayingCry(false));
    audio.addEventListener('error', () => setIsPlayingCry(false));
    audio.play().catch(() => setIsPlayingCry(false));
  };

  if (loading) {
    return (
      <div>
        <div className="detail-topbar">
          <Link to="/" className="btn btn-secondary">
            ← Retour au Pokédex
          </Link>
        </div>
        <div className="detail-hero" aria-label="Chargement de la fiche Pokémon">
          <div className="detail-hero-grid">
            <div className="skeleton-box" style={{ height: '300px', borderRadius: '16px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="skeleton-box" style={{ width: '80px', height: '20px' }} />
              <div className="skeleton-box" style={{ width: '55%', height: '38px' }} />
              <div className="skeleton-box" style={{ width: '90%', height: '64px' }} />
              <div className="skeleton-box" style={{ width: '220px', height: '44px' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !pokemon) {
    return (
      <div className="state-card" role="alert">
        <h2>Pokémon introuvable</h2>
        <p>{error || 'Ce Pokémon n’existe pas dans le Pokédex.'}</p>
        <Link to="/" className="btn btn-primary">
          Retour à l'accueil
        </Link>
      </div>
    );
  }

  const primaryType = pokemon.types[0] || 'normal';
  const typeMeta = TYPE_META[primaryType] || TYPE_META.normal;
  const inTeam = isInTeam(pokemon.id);
  const teamDisabled = !inTeam && isFull;
  const displayedArtwork = isShiny && pokemon.artworkShiny ? pokemon.artworkShiny : pokemon.artwork;

  return (
    <article>
      <div className="detail-topbar">
        <Link to="/" className="btn btn-secondary">
          ← Retour au Pokédex
        </Link>

        <div className="detail-nav-siblings">
          {pokemon.speciesId > 1 && (
            <Link to={`/pokemon/${pokemon.speciesId - 1}`} className="btn btn-ghost">
              ← {formatPokemonId(pokemon.speciesId - 1)}
            </Link>
          )}
          {pokemon.speciesId < MAX_STANDARD_POKEMON_ID && (
            <Link to={`/pokemon/${pokemon.speciesId + 1}`} className="btn btn-ghost">
              {formatPokemonId(pokemon.speciesId + 1)} →
            </Link>
          )}
        </div>
      </div>

      <section className="detail-hero">
        <div className="detail-hero-grid">
          <div
            className="detail-visual"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${typeMeta.tint} 0%, var(--bg) 75%)`,
            }}
          >
            <img
              src={displayedArtwork}
              alt={`${pokemon.nameFr}${isShiny ? ' chromatique' : ''}`}
              width="240"
              height="240"
              fetchPriority="high"
              className="detail-artwork"
            />

            <div className="detail-media-actions">
              <button
                type="button"
                className={`btn ${isShiny ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setIsShiny((prev) => !prev)}
                aria-pressed={isShiny}
              >
                {isShiny ? '★ Chromatique (Shiny)' : '☆ Voir en Shiny'}
              </button>

              {pokemon.cry && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handlePlayCry}
                  disabled={isPlayingCry}
                >
                  {isPlayingCry ? 'Lecture…' : 'Écouter le cri'}
                </button>
              )}
            </div>
          </div>

          <div className="detail-info">
            <span className="pokemon-number">{formatPokemonId(pokemon.speciesId)}</span>
            <h1 id="main-heading" tabIndex="-1">
              {pokemon.nameFr}
            </h1>
            {pokemon.genusFr && <p className="detail-genus">{pokemon.genusFr}</p>}

            <div className="pokemon-types" style={{ justifyContent: 'flex-start' }}>
              {pokemon.types.map((typeKey) => (
                <TypeBadge key={typeKey} typeKey={typeKey} size="lg" />
              ))}
            </div>

            {pokemon.varieties && pokemon.varieties.length > 1 && (
              <div className="variety-section">
                <span className="field-label">
                  Formes disponibles ({pokemon.varieties.length})
                </span>
                <div className="variety-switcher" role="navigation" aria-label="Formes du Pokémon">
                  {pokemon.varieties.map((variety) => {
                    const isCurrent = variety.id === pokemon.id;
                    return (
                      <Link
                        key={variety.id}
                        to={`/pokemon/${variety.id}`}
                        className={`variety-btn${isCurrent ? ' active' : ''}`}
                        aria-current={isCurrent ? 'page' : undefined}
                      >
                        {variety.labelFr}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="detail-description">{pokemon.descriptionFr}</p>

            <div className="detail-metrics">
              <div className="metric-box">
                <span className="metric-label">Taille</span>
                <span className="metric-value">{pokemon.heightMeters} m</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Poids</span>
                <span className="metric-value">{pokemon.weightKg} kg</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Total stats</span>
                <span className="metric-value">{pokemon.totalStats}</span>
              </div>
            </div>

            <button
              type="button"
              className={`btn ${inTeam ? 'btn-secondary' : 'btn-primary'}`}
              onClick={() => toggleTeam(pokemon)}
              disabled={teamDisabled}
              aria-pressed={inTeam}
            >
              {inTeam
                ? 'Retirer de mon équipe'
                : teamDisabled
                ? `Équipe complète (${maxSize}/${maxSize})`
                : 'Ajouter à mon équipe'}
            </button>
          </div>
        </div>
      </section>

      <div className="detail-sections">
        <section className="detail-card">
          <h2>Statistiques de base</h2>
          <div className="stats-list">
            {pokemon.stats.map((stat) => {
              const pct = Math.min(100, Math.round((stat.value / 200) * 100));
              return (
                <div key={stat.key} className="stat-row">
                  <span className="stat-label">{stat.label}</span>
                  <span className="stat-value">{stat.value}</span>
                  <div className="stat-track" aria-hidden="true">
                    <div
                      className="stat-fill"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: getStatColor(stat.value),
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="stat-total">
            <span>Total</span>
            <span>{pokemon.totalStats}</span>
          </div>
        </section>

        <section className="detail-card">
          <h2>Talents & Évolutions</h2>

          <div style={{ marginBottom: '22px' }}>
            <span className="field-label" style={{ display: 'block', marginBottom: '8px' }}>
              Talents
            </span>
            <div className="chips-list">
              {pokemon.abilities.map((ability) => (
                <span
                  key={ability.name}
                  className={`ability-chip${ability.isHidden ? ' hidden' : ''}`}
                >
                  {ability.name}
                  {ability.isHidden ? ' (caché)' : ''}
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="field-label" style={{ display: 'block', marginBottom: '10px' }}>
              Chaîne d'évolution
            </span>
            {pokemon.evolutions.length > 0 ? (
              <div className="evo-chain">
                {pokemon.evolutions.map((evo) => (
                  <Link
                    key={evo.id}
                    to={`/pokemon/${evo.id}`}
                    className={`evo-item${evo.id === pokemon.speciesId ? ' current' : ''}`}
                  >
                    <img
                      src={evo.artwork}
                      alt={evo.nameFr}
                      width="72"
                      height="72"
                      loading="lazy"
                    />
                    <strong>{evo.nameFr}</strong>
                    <span className="evo-level">
                      {evo.minLevel ? `Niv. ${evo.minLevel}` : formatPokemonId(evo.id)}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="page-subtitle">Aucune évolution connue.</p>
            )}
          </div>
        </section>

        {pokemon.moves.length > 0 && (
          <section className="detail-card" style={{ gridColumn: '1 / -1' }}>
            <h2>Attaques principales</h2>
            <div className="chips-list">
              {pokemon.moves.map((move) => (
                <span key={move} className="move-chip">
                  {move}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
