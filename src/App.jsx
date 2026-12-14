import FiltroAnimal from './Pages/filtro/FiltroAnimal.jsx';
import React from "react";
import { Routes, Route } from "react-router-dom";

import LayoutNav from "./Layout/LayoutNav.jsx";
import AdminRoute from './Components/AdminRoute.jsx';
import LandingPage from "./Pages/landingPage/landing.jsx";
import Auth from "./Pages/auth/auth.jsx";
import Home from "./Pages/home/index.jsx";
import Profile from "./Pages/profile/profile.jsx";
import BadRequest from "./Pages/badRequest/error.jsx";
import PetPage from "./Pages/pet-page/PetPage.jsx";
import CadastroAnimal from "./Pages/CadastroAnimal/CadastroAnimal.jsx";
import MissingAnimalPage from './Pages/missinganimal/missinganimal.jsx';
import Settings from "./Pages/settingsPage/settings.jsx";
import AdminPanel from "./Pages/AdminPanel/AdminPanel.jsx"
import CommunityPage from "./Pages/Comunidade/CommunityPage.jsx";
import MatchPage from "./Pages/match/MatchPage.jsx";
import ProtectedRoute from "./Components/ProtectedRoute.jsx";
import OngDashboard from "./Pages/OngDashboard/OngDashboard.jsx";
import AnimalDetails from "./Pages/AnimalDetails/AnimalDetails.jsx";
import EsqueciSenha from "./Pages/auth/EsqueciSenha.jsx";

function App() {
  return (
    <Routes>
      {/* Grupo de Rotas 1: Páginas SEM a Navbar */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/esqueci-senha" element={<EsqueciSenha />} />
      <Route path="/esqueci-minha-senha" element={<EsqueciSenha />} />
      <Route path="*" element={<BadRequest />} />

      {/* Grupo de Rotas 2: Páginas COM a Navbar */}
      <Route element={<LayoutNav />}>

        <Route path="/home" element={<Home />} />
        <Route path="/feed" element={<Home />} />
        <Route path="/filtro" element={<FiltroAnimal />} /> 
        <Route path="/categoria" element={<FiltroAnimal />} />
        <Route path="/categories" element={<FiltroAnimal />} />
        <Route path="/pet/:petId" element={<PetPage />} />
        <Route path="/profile" element={<ProtectedRoute> <Profile /> </ProtectedRoute>} />
        <Route path="/profile/:userId" element={<Profile />} />
        <Route path="/cadastro-animal" element={<ProtectedRoute> <CadastroAnimal /> </ProtectedRoute>} />
        <Route path="/missinganimal" element={<MissingAnimalPage />} />
        <Route path="/settings" element={<ProtectedRoute> <Settings /> </ProtectedRoute>} />
        <Route path="/panel" element={<AdminRoute> <AdminPanel /> </AdminRoute>}/>
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/match" element={<MatchPage />} />
        <Route path="/ong-dashboard" element={<ProtectedRoute allowedUserType="ONG"> <OngDashboard /> </ProtectedRoute>} />
        <Route path="/animal/:id" element={<AnimalDetails />} />

      </Route>
    </Routes>
  );
}

export default App;
