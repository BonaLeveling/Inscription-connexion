import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import Inscription from './Inscription.jsx';
import Connexion from './Connexion.jsx';
import Dashbord from './Dashbord.jsx';
import ModifierProfil from './ModifierProfil.jsx';

const root = document.getElementById("root");

ReactDOM.createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/connexion" element={<Connexion />} />
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/dashboard" element={<Dashbord />} />
        <Route path="/modifier-profil" element={<ModifierProfil />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);



