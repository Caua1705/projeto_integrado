import { useLayoutEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import EsqueciSenha from "./pages/EsqueciSenha";
import RedefinirSenha from "./pages/RedefinirSenha";
import Home from "./pages/Home";
import Biblioteca from "./pages/Biblioteca";
import Acervo from "./pages/Acervo";
import LivroDetalhe from "./pages/LivroDetalhe";
import Favoritos from "./pages/Favoritos";
import MinhaConta from "./pages/MinhaConta";
import AdminLivros from "./pages/AdminLivros";
import AdminUsuarios from "./pages/AdminUsuarios";
import AdminPainel from "./pages/AdminPainel";
import NaoEncontrada from "./pages/NaoEncontrada";
import { recursos } from "./utils/recursos";
import { tituloDaRota } from "./utils/titulos";

// Troca o título da aba a cada tela.
function TituloDaAba() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    document.title = tituloDaRota(pathname);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <TituloDaAba />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Register />} />
          {recursos.recuperacao && <Route path="/esqueci-senha" element={<EsqueciSenha />} />}
          {recursos.recuperacao && <Route path="/redefinir-senha" element={<RedefinirSenha />} />}
          <Route element={<ProtectedRoute profiles={["ALUNO", "PROFESSOR", "ADMINISTRADOR"]} />}>
            <Route path="/biblioteca" element={<Biblioteca />} />
            <Route path="/acervo" element={<Acervo />} />
            <Route path="/livros/:id" element={<LivroDetalhe />} />
            <Route path="/favoritos" element={<Favoritos />} />
            <Route path="/conta" element={<MinhaConta />} />
          </Route>
          <Route element={<ProtectedRoute profiles={["ADMINISTRADOR"]} />}>
            <Route path="/admin" element={<Navigate to="/admin/livros" replace />} />
            <Route path="/admin/livros" element={<AdminLivros />} />
            <Route path="/admin/usuarios" element={<AdminUsuarios />} />
            {recursos.painel && <Route path="/admin/painel" element={<AdminPainel />} />}
          </Route>
          <Route path="*" element={<NaoEncontrada />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
