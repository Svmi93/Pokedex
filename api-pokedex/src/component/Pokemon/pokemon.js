import React, { useState, useEffect } from 'react';

const typeColors = {
    normal: '#A8A77A',
    fire: '#EE8130',
    water: '#6390F0',
    electric: '#F7D02C',
    grass: '#7AC74C',
    ice: '#96D9D6',
    fighting: '#C22E28',
    poison: '#A33EA1',
    ground: '#E2BF65',
    flying: '#A98FF3',
    psychic: '#F95587',
    bug: '#A6B91A',
    rock: '#B6A136',
    ghost: '#735797',
    dragon: '#6F35FC',
    dark: '#705746',
    steel: '#B7B7CE',
    fairy: '#D685AD',
};
function Pokemon({ pokemonUrl }) {
    const [pokemon, setPokemon] = useState(null);
    const [error, setError] = useState(null);



    useEffect(() => {
        const fetchPokemonDetails = async () => {
            try {
                const response = await fetch(pokemonUrl);
                const data = await response.json();
                setPokemon(data);
            } catch (err) {
                setError("Erreur lors du chargement des détails du Pokémon");
            }
        };

        fetchPokemonDetails();
    }, [pokemonUrl]);

    if (error) return <p>{error}</p>; 
    if (!pokemon) return <p>Chargement du Pokémon...</p>; 

    return (
        <div
        className="pokemon-card"
        style={{
            border: `3px solid ${
                typeColors[pokemon.types[0].type.name] || '#000'
            }`, 
        }}
    >
            <h3>{pokemon.name}</h3>
            <img src={pokemon.sprites.front_default} alt={pokemon.name} />
            <p className="pokemon-types">
                {pokemon.types.map((type) => (
                    <span
                        key={type.type.name}
                        style={{
                            backgroundColor: typeColors[type.type.name],
                            color: 'white',
                            padding: '5px 10px',
                            borderRadius: '5px',
                            margin: '0 5px',
                            display: 'inline-block',
                        }}
                    >
                        {type.type.name}
                    </span>
                ))}
            </p>
            <p className="pokemon-moves">Moves : {pokemon.moves.slice(0, 5).map(move => move.move.name).join(', ')}</p> {/* Limité à 5 moves */}
        </div>
    );
}

export default Pokemon;


