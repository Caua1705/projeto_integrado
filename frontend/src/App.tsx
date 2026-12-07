import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Biblioteca from "./pages/Biblioteca";
import MinhaConta from "./pages/MinhaConta";
import AdminLivros from "./pages/AdminLivros";
import AdminUsuarios from "./pages/AdminUsuarios";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Register />} />
          <Route element={<ProtectedRoute profiles={["ALUNO", "PROFESSOR", "ADMINISTRADOR"]} />}>
            <Route path="/biblioteca" element={<Biblioteca />} />
            <Route path="/conta" element={<MinhaConta />} />
          </Route>
          <Route element={<ProtectedRoute profiles={["ADMINISTRADOR"]} />}>
            <Route path="/admin" element={<Navigate to="/admin/livros" replace />} />
            <Route path="/admin/livros" element={<AdminLivros />} />
            <Route path="/admin/usuarios" element={<AdminUsuarios />} />
          </Route>
          <Route path="*" element={<Home />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
