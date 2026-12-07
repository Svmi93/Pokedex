import React from 'react';
import { usePokemonCatalog } from '../../hooks/usePokemonCatalog';
import Pokemon from '../Pokemon/pokemon';
import { FORM_FILTERS, GENERATIONS, TYPE_LIST, TYPE_META } from '../../data/pokemonConstants';

function buildPageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) pages.push('ellipsis-left');
  for (let p = left; p <= right; p += 1) pages.push(p);
  if (right < total - 1) pages.push('ellipsis-right');
  pages.push(total);
  return pages;
}

export default function Pokemons() {
  const {
    items,
    loading,
    error,
    search,
    selectedTypes,
    selectedGen,
    selectedForm,
    page,
    totalPages,
    totalResults,
    hasActiveFilters,
    setSearch,
    toggleType,
    setSelectedGen,
    setSelectedForm,
    setPage,
    resetFilters,
    retry,
  } = usePokemonCatalog();

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pageNumbers = buildPageNumbers(page, totalPages);

  return (
    <div>
      <div className="hero-header">
        <div>
          <h1 id="main-heading" tabIndex="-1" className="page-title">
            Explorer le Pokédex
          </h1>
          <p className="page-subtitle">
            Parcours tous les Pokémon et leurs formes (Méga, Gigamax, Alola, Galar, Hisui, Paldea…) et compose ton équipe de 6.
          </p>
        </div>

        <div className="results-pill" aria-live="polite">
          {totalResults} Pokémon trouvé{totalResults > 1 ? 's' : ''}
        </div>
      </div>

      <section className="filters-panel" aria-label="Filtres de recherche">
        <div className="filters-row">
          <div className="field-group">
            <label htmlFor="pokemon-search" className="field-label">
              Rechercher (nom ou numéro)
            </label>
            <input
              id="pokemon-search"
              type="search"
              className="input-control"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ex : dracaufeu, évoli, méga, #025..."
              autoComplete="off"
            />
          </div>

          <div className="field-group">
            <label htmlFor="pokemon-gen" className="field-label">
              Génération
            </label>
            <select
              id="pokemon-gen"
              className="select-control"
              value={selectedGen}
              onChange={(e) => setSelectedGen(e.target.value)}
            >
              {GENERATIONS.map((gen) => (
                <option key={gen.id} value={gen.id}>
                  {gen.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="pokemon-form" className="field-label">
              Formes
            </label>
            <select
              id="pokemon-form"
              className="select-control"
              value={selectedForm}
              onChange={(e) => setSelectedForm(e.target.value)}
            >
              {FORM_FILTERS.map((form) => (
                <option key={form.id} value={form.id}>
                  {form.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={resetFilters}
            disabled={!hasActiveFilters}
          >
            Réinitialiser
          </button>
        </div>

        <div className="field-group">
          <div className="field-label-row">
            <span className="field-label">
              Filtrer par type ({selectedTypes.length}/2)
            </span>
            <span className="field-hint">
              {selectedTypes.length === 2
                ? `Double type : ${selectedTypes.map((k) => TYPE_META[k]?.fr || k).join(' + ')}`
                : "Sélectionne jusqu'à 2 types pour afficher un double type précis"}
            </span>
          </div>
          <div className="type-filter-bar" role="group" aria-label="Types de Pokémon">
            <button
              type="button"
              className={`type-chip${selectedTypes.length === 0 ? ' active' : ''}`}
              aria-pressed={selectedTypes.length === 0}
              onClick={() => toggleType('all')}
              style={
                selectedTypes.length === 0
                  ? { backgroundColor: 'var(--accent)', color: '#ffffff' }
                  : undefined
              }
            >
              Tous
            </button>
            {TYPE_LIST.map((type) => {
              const active = selectedTypes.includes(type.key);
              const disabled = !active && selectedTypes.length >= 2;
              return (
                <button
                  key={type.key}
                  type="button"
                  className={`type-chip${active ? ' active' : ''}`}
                  aria-pressed={active}
                  disabled={disabled}
                  onClick={() => toggleType(type.key)}
                  style={
                    active
                      ? { backgroundColor: type.color, color: type.text }
                      : undefined
                  }
                >
                  {type.fr}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {error ? (
        <div className="state-card" role="alert">
          <h2>Oups, une erreur est survenue</h2>
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={retry}>
            Réessayer
          </button>
        </div>
      ) : loading ? (
        <ul className="pokemon-grid" aria-label="Chargement des Pokémon">
          {Array.from({ length: 12 }, (_, idx) => (
            <li key={idx} className="skeleton-card" aria-hidden="true">
              <div className="skeleton-box" style={{ width: '48px', height: '14px', alignSelf: 'flex-start' }} />
              <div className="skeleton-box skeleton-circle" />
              <div className="skeleton-box" style={{ width: '65%', height: '20px' }} />
              <div className="skeleton-box" style={{ width: '45%', height: '24px', borderRadius: '999px' }} />
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <div className="state-card">
          <h2>Aucun Pokémon trouvé</h2>
          <p>Essaie un autre nom, un numéro (#001 à #1025) ou réinitialise tes filtres.</p>
          {hasActiveFilters && (
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              Réinitialiser les filtres
            </button>
          )}
        </div>
      ) : (
        <>
          <ul className="pokemon-grid">
            {items.map((pokemon, idx) => (
              <Pokemon key={pokemon.id} pokemon={pokemon} isAboveFold={idx < 4} />
            ))}
          </ul>

          {totalPages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              <button
                type="button"
                className="page-btn"
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
              >
                Précédent
              </button>

              {pageNumbers.map((entry) =>
                typeof entry === 'string' ? (
                  <span key={entry} className="page-ellipsis" aria-hidden="true">
                    …
                  </span>
                ) : (
                  <button
                    key={entry}
                    type="button"
                    className={`page-btn${entry === page ? ' active' : ''}`}
                    aria-current={entry === page ? 'page' : undefined}
                    onClick={() => handlePageChange(entry)}
                  >
                    {entry}
                  </button>
                )
              )}

              <button
                type="button"
                className="page-btn"
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
              >
                Suivant
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
