import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Planilha from "./pages/Planilha";
import Investimentos from "./pages/Investimentos";
import Metas from "./pages/Metas";
import Estrategias from "./pages/Estrategias";
import RendaExtra from "./pages/RendaExtra";
import Perfil from "./pages/Perfil";
import Dicas from "./pages/Dicas";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/planilha" element={<Planilha />} />
            <Route path="/investimentos" element={<Investimentos />} />
            <Route path="/metas" element={<Metas />} />
            <Route path="/estrategias" element={<Estrategias />} />
            <Route path="/renda-extra" element={<RendaExtra />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/dicas" element={<Dicas />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </div>
  );
}

export default App;

export default App;