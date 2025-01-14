import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Accueil from './component/accueil/accueil';

function App() {
    return (
        <Router>
            <nav>
                <Link to="/accueil">Accueil</Link>
            </nav>
            <Routes>
                <Route path="/accueil" element={<Accueil />} />
            </Routes>
        </Router>
    );
}

export default App;

