import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { useAuth } from "../context/AuthContext";
import { rotuloPerfil } from "../services/usuarios";

// Página inicial da área logada. A consulta ao acervo, os favoritos e o
// download dos livros entram nas próximas entregas.
export default function Biblioteca() {
  const { user } = useAuth();
  const admin = user.perfil === "ADMINISTRADOR";

  return (
    <AppLayout>
      <div className="app-narrow">
        <div className="app-page-header">
          <div>
            <span className="app-eyebrow">{rotuloPerfil(user.perfil)}</span>
            <h1 className="app-title">
              Olá, <em>{user.nome.split(" ")[0] || "leitor"}.</em>
            </h1>
            <p className="app-subtitle">Sua biblioteca em um só lugar.</p>
          </div>
        </div>

        <section className="app-card">
          <h2>Acervo</h2>
          <p>A consulta de livros, os favoritos e o download serão disponibilizados nas próximas entregas.</p>
          {admin && (
            <Link to="/admin/livros" className="app-button">Cadastrar livros no acervo</Link>
          )}
        </section>

        <section className="app-card">
          <h2>Minha conta</h2>
          <p>Atualize seus dados, troque a senha ou desative a sua conta.</p>
          <Link to="/conta" className="app-button app-button-ghost">Abrir minha conta</Link>
        </section>

        {admin && (
          <section className="app-card">
            <h2>Usuários</h2>
            <p>Cadastre, pesquise, edite, desative e exclua usuários da biblioteca.</p>
            <Link to="/admin/usuarios" className="app-button app-button-ghost">Gerenciar usuários</Link>
          </section>
        )}
      </div>
    </AppLayout>
  );
}
