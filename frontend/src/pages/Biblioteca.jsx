import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { useAuth } from "../context/AuthContext";
import { rotuloPerfil } from "../services/usuarios";
import { recursos } from "../utils/recursos";

// Página inicial da área logada: atalhos para o acervo, os favoritos e a conta.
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
          <p>Busque livros por título, autor ou área de conhecimento e baixe o PDF.</p>
          <Link to="/acervo" className="app-button">Explorar o acervo</Link>
        </section>

        <section className="app-card">
          <h2>Favoritos</h2>
          <p>Os livros que você marcou com o coração ficam guardados aqui.</p>
          <Link to="/favoritos" className="app-button app-button-ghost">Ver meus favoritos</Link>
        </section>

        {admin && recursos.painel && (
          <section className="app-card">
            <h2>Painel de leitura</h2>
            <p>Veja os 10 livros mais visualizados e os 10 mais baixados.</p>
            <Link to="/admin/painel" className="app-button app-button-ghost">Abrir o painel</Link>
          </section>
        )}

        {admin && (
          <section className="app-card">
            <h2>Gerenciar acervo</h2>
            <p>Cadastre, edite e exclua livros e emita o relatório do acervo.</p>
            <Link to="/admin/livros" className="app-button app-button-ghost">Abrir gestão do acervo</Link>
          </section>
        )}

        <section className="app-card">
          <h2>Minha conta</h2>
          <p>Atualize seus dados ou desative a sua conta.</p>
          <Link to="/conta" className="app-button app-button-ghost">Abrir minha conta</Link>
        </section>

        {admin && (
          <section className="app-card">
            <h2>Usuários</h2>
            <p>{recursos.usuarios ? "Pesquise usuários, mude perfis e desative ou reative contas." : "Pesquise e exclua usuários cadastrados."}</p>
            <Link to="/admin/usuarios" className="app-button app-button-ghost">Gerenciar usuários</Link>
          </section>
        )}
      </div>
    </AppLayout>
  );
}
