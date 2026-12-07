import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPokemonDetails, getMovesInfoBatch } from '../../api/pokemonApi';
import TypeBadge from '../TypeBadge/TypeBadge';
import { useTeam } from '../../context/TeamContext';
import {
  MAX_STANDARD_POKEMON_ID,
  TYPE_META,
  formatPokemonId,
  getStatColor,
} from '../../data/pokemonConstants';
import { formatMultiplier, getDefensiveMatchups } from '../../data/typeChart';

export default function PokemonDetail() {
  const { id } = useParams();
  const numericId = Number(id);

  const [pokemon, setPokemon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isShiny, setIsShiny] = useState(false);
  const [isPlayingCry, setIsPlayingCry] = useState(false);
  const [movesMap, setMovesMap] = useState({});
  const [movesLoading, setMovesLoading] = useState(false);
  const [hoveredAbility, setHoveredAbility] = useState(null);
  const [pinnedAbility, setPinnedAbility] = useState(null);
  const [hoveredMove, setHoveredMove] = useState(null);
  const [pinnedMove, setPinnedMove] = useState(null);
  const audioRef = useRef(null);

  const { isInTeam, toggleTeam, isFull, maxSize } = useTeam();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setIsShiny(false);
    setIsPlayingCry(false);
    setMovesMap({});
    setHoveredAbility(null);
    setPinnedAbility(null);
    setHoveredMove(null);
    setPinnedMove(null);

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

  useEffect(() => {
    let cancelled = false;
    if (!pokemon?.moves?.length) return undefined;

    setMovesLoading(true);
    getMovesInfoBatch(pokemon.moves.map((m) => m.slug)).then((detailsList) => {
      if (cancelled) return;
      const nextMap = {};
      detailsList.forEach((item) => {
        if (item?.slug) nextMap[item.slug] = item;
      });
      setMovesMap(nextMap);
      setMovesLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [pokemon]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setHoveredAbility(null);
        setPinnedAbility(null);
        setHoveredMove(null);
        setPinnedMove(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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
  const { weaknesses, resistances, immunities } = getDefensiveMatchups(pokemon.types);
  const activeAbilitySlug = hoveredAbility || pinnedAbility;
  const activeAbility = pokemon.abilities.find((a) => a.slug === activeAbilitySlug) || null;
  const activeMoveSlug = hoveredMove || pinnedMove;
  const activeMove = activeMoveSlug ? movesMap[activeMoveSlug] || null : null;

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
              {pokemon.abilities.map((ability) => {
                const isSelected = activeAbilitySlug === ability.slug;
                return (
                  <button
                    key={ability.slug}
                    type="button"
                    className={`ability-chip ability-chip--interactive${
                      ability.isHidden ? ' hidden' : ''
                    }${isSelected ? ' is-active' : ''}`}
                    onMouseEnter={() => setHoveredAbility(ability.slug)}
                    onMouseLeave={() => setHoveredAbility(null)}
                    onFocus={() => setHoveredAbility(ability.slug)}
                    onBlur={() => setHoveredAbility(null)}
                    onClick={() =>
                      setPinnedAbility((prev) =>
                        prev === ability.slug ? null : ability.slug
                      )
                    }
                    aria-expanded={isSelected}
                  >
                    {ability.nameFr}
                    {ability.isHidden ? ' (caché)' : ''}
                  </button>
                );
              })}
            </div>
            <div
              className={`info-box${activeAbility ? ' info-box--active' : ''}`}
              aria-live="polite"
            >
              {activeAbility ? (
                <>
                  <div className="info-box-header">
                    <strong>{activeAbility.nameFr}</strong>
                    {activeAbility.isHidden && (
                      <span className="info-tag">Talent caché</span>
                    )}
                  </div>
                  <p className="info-box-desc">{activeAbility.descriptionFr}</p>
                </>
              ) : (
                <p className="info-box-placeholder">
                  Survole ou clique sur un talent pour afficher sa description en français.
                </p>
              )}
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

        <section className="detail-card" style={{ gridColumn: '1 / -1' }}>
          <h2>Faiblesses & Résistances</h2>
          <div className="matchups-grid">
            <div className="matchup-group">
              <span className="field-label">Faiblesses ({weaknesses.length})</span>
              {weaknesses.length > 0 ? (
                <div className="matchup-list">
                  {weaknesses.map(({ type, multiplier }) => (
                    <span
                      key={type}
                      className={`matchup-pill${multiplier >= 4 ? ' matchup-pill--quad' : ''}`}
                    >
                      <TypeBadge typeKey={type} size="sm" />
                      <span className="matchup-mult matchup-mult--weak">
                        {formatMultiplier(multiplier)}
                      </span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="field-hint">Aucune faiblesse.</p>
              )}
            </div>

            <div className="matchup-group">
              <span className="field-label">Résistances ({resistances.length})</span>
              {resistances.length > 0 ? (
                <div className="matchup-list">
                  {resistances.map(({ type, multiplier }) => (
                    <span key={type} className="matchup-pill">
                      <TypeBadge typeKey={type} size="sm" />
                      <span className="matchup-mult matchup-mult--resist">
                        {formatMultiplier(multiplier)}
                      </span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="field-hint">Aucune résistance.</p>
              )}
            </div>

            <div className="matchup-group">
              <span className="field-label">Immunités ({immunities.length})</span>
              {immunities.length > 0 ? (
                <div className="matchup-list">
                  {immunities.map(({ type }) => (
                    <span key={type} className="matchup-pill">
                      <TypeBadge typeKey={type} size="sm" />
                      <span className="matchup-mult matchup-mult--immune">×0</span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="field-hint">Aucune immunité.</p>
              )}
            </div>
          </div>
        </section>

        {pokemon.moves.length > 0 && (
          <section className="detail-card" style={{ gridColumn: '1 / -1' }}>
            <div className="field-label-row" style={{ marginBottom: '12px' }}>
              <h2 style={{ margin: 0 }}>Techniques principales</h2>
              {movesLoading && (
                <span className="field-hint">Traduction des techniques en cours…</span>
              )}
            </div>

            <div
              className={`info-box move-info-box${activeMove ? ' info-box--active' : ''}`}
              aria-live="polite"
            >
              {activeMove ? (
                <>
                  <div className="info-box-header">
                    <strong>{activeMove.nameFr}</strong>
                    <TypeBadge typeKey={activeMove.type} size="sm" />
                    <span className="info-tag">{activeMove.damageClass}</span>
                    <span className="move-stats-inline">
                      Puissance : <strong>{activeMove.power ?? '—'}</strong> · Précision :{' '}
                      <strong>{activeMove.accuracy ? `${activeMove.accuracy} %` : '—'}</strong> · PP :{' '}
                      <strong>{activeMove.pp ?? '—'}</strong>
                    </span>
                  </div>
                  <p className="info-box-desc">{activeMove.descriptionFr}</p>
                </>
              ) : (
                <p className="info-box-placeholder">
                  Survole ou clique sur une technique ci-dessous pour voir son type, sa puissance et sa description en français.
                </p>
              )}
            </div>

            <div className="chips-list">
              {pokemon.moves.map((move) => {
                const detail = movesMap[move.slug];
                const moveType = detail?.type;
                const dotColor = moveType ? TYPE_META[moveType]?.color : null;
                const isSelected = activeMoveSlug === move.slug;
                return (
                  <button
                    key={move.slug}
                    type="button"
                    className={`move-chip move-chip--interactive${
                      isSelected ? ' is-active' : ''
                    }`}
                    onMouseEnter={() => setHoveredMove(move.slug)}
                    onMouseLeave={() => setHoveredMove(null)}
                    onFocus={() => setHoveredMove(move.slug)}
                    onBlur={() => setHoveredMove(null)}
                    onClick={() =>
                      setPinnedMove((prev) => (prev === move.slug ? null : move.slug))
                    }
                    aria-expanded={isSelected}
                  >
                    {dotColor && (
                      <span
                        className="move-type-dot"
                        style={{ backgroundColor: dotColor }}
                        aria-hidden="true"
                      />
                    )}
                    <span>{detail?.nameFr || move.nameFr}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
