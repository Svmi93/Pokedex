import { useState, useEffect } from 'react';
import { api } from "../api/config";

export function useGetAllPokemon() {
    const [pokemons, setPokemons] = useState([]);
    const [error, setError] = useState(null);

    const fetchPokemons = async () => {
        try {
            const response = await api.get('pokemon/?offset=0&limit=200'); 
            setPokemons(response.data.results);
            console.log("Pokémons récupérés :", response.data.results);
        } catch (error) {
            setError("Erreur lors de la récupération des Pokémon");
        }
    };

    useEffect(() => {
        fetchPokemons();
    }, []);

    return { pokemons, error };
}

