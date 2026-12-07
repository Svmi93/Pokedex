import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTeam } from '../../context/TeamContext';
import TypeBadge from '../TypeBadge/TypeBadge';
import { TYPE_META, formatPokemonId } from '../../data/pokemonConstants';

export default function Team() {
  const { team, maxSize, removeFromTeam, clearTeam } = useTeam();

  useEffect(() => {
    document.title = 'Mon Équipe | Pokédex';
  }, []);

  const coveredTypes = useMemo(() => {
    const set = new Set();
    team.forEach((member) => {
      (member.types || []).forEach((t) => set.add(t));
    });
    return Array.from(set);
  }, [team]);

  const emptySlotsCount = Math.max(0, maxSize - team.length);

  return (
    <div>
      <div className="hero-header">
        <div>
          <h1 id="main-heading" tabIndex="-1" className="page-title">
            Mon Équipe
          </h1>
          <p className="page-subtitle">
            Compose ton équipe de {maxSize} Pokémon — sauvegardée automatiquement sur ce navigateur.
          </p>
        </div>

        <div className="results-pill">
          {team.length} / {maxSize} emplacements utilisés
        </div>
      </div>

      <div className="team-summary-bar">
        <div>
          <span className="field-label" style={{ display: 'block', marginBottom: '8px' }}>
            Types couverts ({coveredTypes.length})
          </span>
          {coveredTypes.length > 0 ? (
            <div className="pokemon-types" style={{ justifyContent: 'flex-start' }}>
              {coveredTypes.map((typeKey) => (
                <TypeBadge key={typeKey} typeKey={typeKey} size="sm" />
              ))}
            </div>
          ) : (
            <span className="page-subtitle">Ajoute des Pokémon pour analyser ta couverture de types.</span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            Explorer le Pokédex
          </Link>
          {team.length > 0 && (
            <button type="button" className="btn btn-ghost" onClick={clearTeam}>
              Vider l'équipe
            </button>
          )}
        </div>
      </div>

      <div className="team-slots">
        {team.map((member) => {
          const primaryType = member.types?.[0] || 'normal';
          const typeMeta = TYPE_META[primaryType] || TYPE_META.normal;
          return (
            <article
              key={member.id}
              className="pokemon-card"
              style={{
                backgroundImage: `linear-gradient(180deg, ${typeMeta.tint} 0%, transparent 56%)`,
              }}
            >
              <Link to={`/pokemon/${member.id}`} className="pokemon-card-link">
                <div className="pokemon-card-top">
                  <span className="pokemon-number">
                    {formatPokemonId(member.speciesId || member.id)}
                  </span>
                </div>
                <div className="pokemon-artwork-wrap">
                  <img
                    src={member.artwork}
                    alt={member.nameFr}
                    width="136"
                    height="136"
                    className="pokemon-artwork"
                  />
                </div>
                <h2 className="pokemon-name">{member.nameFr}</h2>
                <div className="pokemon-types">
                  {(member.types || []).map((typeKey) => (
                    <TypeBadge key={typeKey} typeKey={typeKey} size="sm" />
                  ))}
                </div>
              </Link>

              <div style={{ padding: '0 16px 16px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ width: '100%' }}
                  onClick={() => removeFromTeam(member.id)}
                  aria-label={`Retirer ${member.nameFr} de mon équipe`}
                >
                  Retirer de l'équipe
                </button>
              </div>
            </article>
          );
        })}

        {Array.from({ length: emptySlotsCount }, (_, idx) => (
          <div key={`empty-${idx}`} className="team-slot-empty">
            <strong>Emplacement #{team.length + idx + 1}</strong>
            <span>Clique sur le cœur d'un Pokémon pour l'ajouter ici.</span>
            <Link to="/" className="btn btn-ghost">
              Choisir un Pokémon
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
