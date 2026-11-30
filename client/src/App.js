import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GameProvider } from './context/GameContext.js';
import Navbar from './components/common/Navbar.js';
import Footer from './components/common/Footer.js';
import JargonDrawer from './components/jargon/JargonDrawer.js';
import Home from './pages/Home.js';
import Simulation from './pages/Simulation.js';
import Dashboard from './pages/Dashboard.js';
import Sandbox from './pages/Sandbox.js';
import Results from './pages/Results.js';

export default function App() {
  return (
    <GameProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#1C1917] overflow-x-clip">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/simulation" element={<Simulation />} />
              <Route path="/sandbox" element={<Sandbox />} />
              <Route path="/results" element={<Results />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <JargonDrawer />
        </div>
      </BrowserRouter>
    </GameProvider>
  );
}
