import React from 'react';
import Pokemons from '../Pokemons/Pokemons';
import './accueil.css';


function Accueil() {
    return (
        <div>
            <h1>Bienvenue sur le Pokédex</h1>
            <Pokemons />
        </div>
    );
}

export default Accueil;


