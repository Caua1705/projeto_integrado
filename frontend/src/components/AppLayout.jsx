import { Link, NavLink, useLocation } from "react-router-dom";
import { ChartColumn, Heart, House, Library, LogOut, Settings2, User, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { recursos } from "../utils/recursos";
import "../style/app.css";

// Estrutura das telas internas: cabeçalho com navegação por perfil e conteúdo.
export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const admin = user.perfil === "ADMINISTRADOR";
  const link = ({ isActive }) => `app-nav-link${isActive ? " is-active" : ""}`;

  return (
    <div className="readflow-app">
      <header className="app-header">
        <Link to="/biblioteca" className="app-brand" aria-label="Biblioteca Virtual, início">
          Biblioteca<span>Virtual.</span>
        </Link>

        <nav className="app-nav" aria-label="Navegação principal">
          <NavLink to="/biblioteca" end className={link}>
            <House size={17} aria-hidden="true" />
            Início
          </NavLink>
          <NavLink to="/acervo" className={({ isActive }) => link({ isActive: isActive || pathname.startsWith("/livros/") })}>
            <Library size={17} aria-hidden="true" />
            Acervo
          </NavLink>
          <NavLink to="/favoritos" className={link}>
            <Heart size={17} aria-hidden="true" />
            Favoritos
          </NavLink>
          {admin && (
            <>
              {recursos.painel && (
                <NavLink to="/admin/painel" className={link}>
                  <ChartColumn size={17} aria-hidden="true" />
                  Painel
                </NavLink>
              )}
              <NavLink to="/admin/livros" className={link}>
                <Settings2 size={17} aria-hidden="true" />
                Gerenciar acervo
              </NavLink>
              <NavLink to="/admin/usuarios" className={link}>
                <Users size={17} aria-hidden="true" />
                Usuários
              </NavLink>
            </>
          )}
        </nav>

        <div className="app-user">
          <NavLink to="/conta" className={link} title="Minha conta">
            <User size={17} aria-hidden="true" />
            <span className="app-user-name">{user.nome.split(" ")[0] || "Minha conta"}</span>
          </NavLink>
          <button type="button" className="app-nav-link" onClick={logout}>
            <LogOut size={17} aria-hidden="true" />
            Sair
          </button>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">© {new Date().getFullYear()} Biblioteca Virtual.</footer>
    </div>
  );
}
