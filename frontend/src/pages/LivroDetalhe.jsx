import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Download, Pencil, Trash2 } from "lucide-react";
import AppLayout from "../components/AppLayout";
import { BotaoFavorito, CapaLivro, EditarLivroModal, ExcluirLivroModal, IconeTroca } from "../components/Livros";
import { useAuth } from "../context/AuthContext";
import useFavoritos from "../hooks/useFavoritos";
import { baixarLivro, buscarLivro, rotuloLicenca } from "../services/livros";
import { mensagemDeErro } from "../utils/erros";
import { montarTitulo } from "../utils/titulos";

// Página do livro (RF003, RF004, RF005): dados, favoritar e baixar o PDF.
// O administrador também edita e exclui o livro por aqui.
export default function LivroDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const admin = user.perfil === "ADMINISTRADOR";
  const favoritos = useFavoritos();
  const [livro, setLivro] = useState(null);
  const [naoEncontrado, setNaoEncontrado] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [baixando, setBaixando] = useState(false);
  const [modal, setModal] = useState(null); // "editar" | "excluir" | null

  useEffect(() => {
    const controller = new AbortController();
    setLivro(null);
    setNaoEncontrado(false);
    setErro("");
    buscarLivro(id, controller.signal)
      .then(setLivro)
      .catch((error) => {
        if (controller.signal.aborted) return;
        // 404, ou um id que nem é número (a API responde 422)
        if ([404, 422].includes(error?.response?.status)) setNaoEncontrado(true);
        else setErro(mensagemDeErro(error, "Não foi possível carregar o livro."));
      });
    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (livro) document.title = montarTitulo(livro.titulo);
    else if (naoEncontrado) document.title = montarTitulo("Livro não encontrado");
  }, [livro, naoEncontrado]);

  const baixar = async () => {
    setBaixando(true);
    setErro("");
    setAviso("");
    try {
      await baixarLivro(livro);
      setAviso("Download iniciado.");
    } catch (error) {
      setErro(mensagemDeErro(error, "Não foi possível baixar o livro."));
    } finally {
      setBaixando(false);
    }
  };

  const fechar = useCallback(() => setModal(null), []);
  const salvo = useCallback((atualizado) => {
    setLivro(atualizado);
    setModal(null);
    setAviso("Alterações salvas.");
  }, []);
  const excluido = useCallback(
    () => navigate("/acervo", { replace: true }),
    [navigate],
  );

  return (
    <AppLayout>
      <Link to="/acervo" className="livro-voltar">
        <ArrowLeft size={16} aria-hidden="true" />
        Voltar ao acervo
      </Link>

      {naoEncontrado && (
        <div className="app-empty">
          <strong>Livro não encontrado.</strong>
          Ele pode ter sido removido do acervo.
          <div>
            <Link to="/acervo" className="app-button">Ver o acervo</Link>
          </div>
        </div>
      )}

      {!livro && !naoEncontrado && (erro ? <p className="app-message" role="alert">{erro}</p> : <p className="app-count">Carregando…</p>)}

      {livro && (
        <article className="livro-detalhe">
          <CapaLivro livro={livro} className="livro-capa-grande" />

          <div className="livro-detalhe-info">
            <span className="app-eyebrow">{livro.area_conhecimento}</span>
            <h1 className="app-title">{livro.titulo}</h1>
            <p className="livro-detalhe-autor">{livro.autor}</p>

            <dl className="livro-dados">
              <div><dt>Autor</dt><dd>{livro.autor}</dd></div>
              <div><dt>Área de conhecimento</dt><dd>{livro.area_conhecimento}</dd></div>
              <div><dt>Editora</dt><dd>{livro.editora || "—"}</dd></div>
              <div><dt>Ano de publicação</dt><dd>{livro.ano_publicacao || "—"}</dd></div>
              {livro.licenca && <div><dt>Licença</dt><dd>{rotuloLicenca(livro.licenca)}</dd></div>}
            </dl>

            <div className="livro-acoes">
              <button type="button" className="app-button" onClick={baixar} disabled={baixando}>
                <IconeTroca icone={Download} carregando={baixando} />
                {baixando ? "Baixando…" : "Baixar PDF"}
              </button>
              <BotaoFavorito
                comTexto
                ativo={favoritos.ehFavorito(livro.id)}
                ocupado={favoritos.livros === null || favoritos.pendente(livro.id)}
                onClick={() => favoritos.alternar(livro)}
              />
            </div>

            <p className="app-message" role="alert">{erro || favoritos.erro}</p>
            <p className="app-message is-success" role="status">{aviso}</p>

            {admin && (
              <section className="livro-admin" aria-label="Administração do livro">
                <span className="app-eyebrow">Administração</span>
                <div className="livro-acoes">
                  <button type="button" className="app-button app-button-ghost" onClick={() => { setAviso(""); setModal("editar"); }}>
                    <Pencil size={16} aria-hidden="true" />
                    Editar dados
                  </button>
                  <button type="button" className="app-button app-button-ghost livro-excluir" onClick={() => setModal("excluir")}>
                    <Trash2 size={16} aria-hidden="true" />
                    Excluir livro
                  </button>
                </div>
              </section>
            )}
          </div>
        </article>
      )}

      {livro && modal === "editar" && <EditarLivroModal livro={livro} onClose={fechar} onSalvo={salvo} />}
      {livro && modal === "excluir" && <ExcluirLivroModal livro={livro} onClose={fechar} onExcluido={excluido} />}
    </AppLayout>
  );
}
