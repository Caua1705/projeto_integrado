import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { CartaoLivro } from "../components/Livros";
import useFavoritos from "../hooks/useFavoritos";

// Livros que o usuário marcou como favoritos (RF005).
export default function Favoritos() {
  const favoritos = useFavoritos();
  const { livros } = favoritos;

  return (
    <AppLayout>
      <div className="app-page-header">
        <div>
          <span className="app-eyebrow">Sua estante</span>
          <h1 className="app-title">Meus <em>favoritos.</em></h1>
        </div>
      </div>

      <p className="app-message" role="alert">{favoritos.erro}</p>
      {livros === null && !favoritos.erro && <p className="app-count">Carregando…</p>}

      {livros?.length === 0 && (
        <div className="app-empty">
          <strong>Você ainda não tem favoritos.</strong>
          Toque no coração de um livro do acervo para guardá-lo aqui.
          <div>
            <Link to="/acervo" className="app-button">Explorar o acervo</Link>
          </div>
        </div>
      )}

      {livros?.length > 0 && (
        <>
          <p className="app-count" role="status">
            {livros.length} {livros.length === 1 ? "livro favorito" : "livros favoritos"}
          </p>
          <div className="livro-grid">
            {livros.map((livro) => (
              <CartaoLivro
                key={livro.id}
                livro={livro}
                favorito
                ocupado={favoritos.pendente(livro.id)}
                onFavoritar={favoritos.alternar}
              />
            ))}
          </div>
        </>
      )}
    </AppLayout>
  );
}
