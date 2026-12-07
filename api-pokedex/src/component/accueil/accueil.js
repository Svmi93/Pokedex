import React, { useEffect } from 'react';
import Pokemons from '../Pokemons/Pokemons';

export default function Accueil() {
  useEffect(() => {
    document.title = 'Pokédex · Explorer';
  }, []);

  return <Pokemons />;
}
