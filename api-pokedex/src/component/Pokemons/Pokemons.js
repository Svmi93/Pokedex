import React from 'react';
import { useGetAllPokemon }  from '../../hooks/getAllPokemon';
import Pokemon from '../Pokemon/pokemon';

function Pokemons() {
    const { pokemons, error } = useGetAllPokemon();

    if (error) return <p>{error}</p>;
    if (!pokemons || pokemons.length === 0) return <p>Chargement...</p>; 

    return (
        <div className="pokemon-grid">
            {pokemons.map((pokemon, index) => (
                <Pokemon key={index} pokemonUrl={pokemon.url} />
            ))}
        </div>
    );
}

export default Pokemons;

