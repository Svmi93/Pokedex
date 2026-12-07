import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { TeamProvider, useTeam } from './context/TeamContext';
import Header from './component/Header/Header';
import Accueil from './component/accueil/accueil';
import PokemonDetail from './component/PokemonDetail/PokemonDetail';
import Team from './component/Team/Team';

function AppLayout() {
  const { announcement } = useTeam();

  return (
    <div className="app-shell">
      <Header />

      <main id="main-content" className="main-content">
        <div className="container">
          <Routes>
            <Route path="/" element={<Accueil />} />
            <Route path="/accueil" element={<Navigate to="/" replace />} />
            <Route path="/pokemon/:id" element={<PokemonDetail />} />
            <Route path="/equipe" element={<Team />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <footer className="site-footer">
        <div className="container">
          Pokédex React · Données fournies par{' '}
          <a
            href="https://pokeapi.co/"
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: 'underline' }}
          >
            PokéAPI
          </a>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <TeamProvider>
      <Router>
        <AppLayout />
      </Router>
    </TeamProvider>
  );
}
