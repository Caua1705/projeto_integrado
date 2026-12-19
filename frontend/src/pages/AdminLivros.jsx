import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Pencil, Plus, Trash2 } from "lucide-react";
import AppLayout from "../components/AppLayout";
import Campo from "../components/Campo";
import Modal from "../components/Modal";
import { CampoLicenca, EditarLivroModal, ExcluirLivroModal, IconeTroca } from "../components/Livros";
import { cadastrarLivro, emitirRelatorioAcervo, listarLivros } from "../services/livros";
import { mensagemDeErro } from "../utils/erros";

const TAMANHO_MAXIMO = 50 * 1024 * 1024; // RN008

const livroVazio = {
  titulo: "",
  autor: "",
  area_conhecimento: "",
  editora: "",
  ano_publicacao: "",
  licenca: "",
  arquivo: null,
};

// Gestão do acervo, restrita ao administrador (RF002, RF006, RN007):
// cadastro com upload do PDF, pesquisa, edição, exclusão e relatório do acervo.
export default function AdminLivros() {
  const [texto, setTexto] = useState("");
  const [livros, setLivros] = useState(null);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [editando, setEditando] = useState(null);
  const [excluindo, setExcluindo] = useState(null);
  const [gerando, setGerando] = useState(false);
  const [novo, setNovo] = useState(null); // null = formulário fechado
  const [erroFormulario, setErroFormulario] = useState("");
  const [enviando, setEnviando] = useState(false);

  const carregar = useCallback(
    (signal) =>
      listarLivros({ titulo: texto }, signal)
        .then((dados) => {
          setLivros(dados);
          setErro("");
        })
        .catch((error) => {
          if (!signal?.aborted) setErro(mensagemDeErro(error, "Não foi possível carregar o acervo."));
        }),
    [texto],
  );

  // Pequeno atraso para não consultar a API a cada tecla
  useEffect(() => {
    const controller = new AbortController();
    const espera = setTimeout(() => carregar(controller.signal), 300);
    return () => {
      clearTimeout(espera);
      controller.abort();
    };
  }, [carregar]);

  const relatorio = async () => {
    setGerando(true);
    setErro("");
    setAviso("");
    try {
      await emitirRelatorioAcervo();
      setAviso("Relatório do acervo emitido.");
    } catch (error) {
      setErro(mensagemDeErro(error, "Não foi possível emitir o relatório."));
    } finally {
      setGerando(false);
    }
  };

  const fecharEdicao = useCallback(() => setEditando(null), []);
  const salvo = useCallback((atualizado) => {
    setEditando(null);
    setLivros((atuais) => atuais?.map((livro) => (livro.id === atualizado.id ? atualizado : livro)));
    setAviso(`"${atualizado.titulo}" atualizado.`);
  }, []);
  const fecharExclusao = useCallback(() => setExcluindo(null), []);
  const excluido = useCallback((livro) => {
    setExcluindo(null);
    setLivros((atuais) => atuais?.filter((item) => item.id !== livro.id));
    setAviso(`"${livro.titulo}" excluído do acervo.`);
  }, []);

  const fechar = useCallback(() => {
    setNovo(null);
    setErroFormulario("");
  }, []);

  const mudar = (campo) => (event) => {
    const valor = campo === "arquivo" ? event.target.files[0] || null : event.target.value;
    setNovo((atual) => ({ ...atual, [campo]: valor }));
    setErroFormulario("");
  };

  const salvar = async (event) => {
    event.preventDefault();
    const { arquivo } = novo;
    if (arquivo.type !== "application/pdf" && !arquivo.name.toLowerCase().endsWith(".pdf")) {
      setErroFormulario("O arquivo deve estar no formato PDF.");
      return;
    }
    if (arquivo.size > TAMANHO_MAXIMO) {
      setErroFormulario("O arquivo deve ter no máximo 50 MB.");
      return;
    }
    setEnviando(true);
    try {
      const criado = await cadastrarLivro(novo);
      fechar();
      setAviso(`"${criado.titulo}" cadastrado.`);
      await carregar();
    } catch (error) {
      setErroFormulario(mensagemDeErro(error, "Não foi possível cadastrar o livro."));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <AppLayout>
      <div className="app-page-header">
        <div>
          <span className="app-eyebrow">Administração</span>
          <h1 className="app-title">Acervo de <em>livros.</em></h1>
        </div>
        <div className="livro-acoes">
          <button type="button" className="app-button app-button-ghost" onClick={relatorio} disabled={gerando}>
            <IconeTroca icone={FileText} carregando={gerando} />
            {gerando ? "Gerando…" : "Emitir relatório"}
          </button>
          <button type="button" className="app-button" onClick={() => { setAviso(""); setNovo(livroVazio); }}>
            <Plus size={18} aria-hidden="true" />
            Cadastrar livro
          </button>
        </div>
      </div>

      <div className="app-toolbar is-single" role="search">
        <Campo rotulo="Pesquisar" type="search" placeholder="Título do livro" value={texto} onChange={(event) => setTexto(event.target.value)} />
      </div>

      <p className="app-message" role="alert">{erro}</p>
      <p className="app-message is-success" role="status">{aviso}</p>
      {livros === null && !erro && <p className="app-count">Carregando…</p>}

      {livros?.length === 0 && texto.trim() && (
        <div className="app-empty"><strong>Nenhum livro encontrado.</strong></div>
      )}

      {livros?.length === 0 && !texto.trim() && (
        <div className="app-empty">
          <strong>Nenhum livro cadastrado ainda.</strong>
          Cadastre o primeiro livro do acervo enviando o arquivo em PDF.
        </div>
      )}

      {livros?.length > 0 && (
        <>
          <p className="app-count" role="status">
            {livros.length} {livros.length === 1 ? (texto.trim() ? "livro encontrado" : "livro cadastrado") : (texto.trim() ? "livros encontrados" : "livros cadastrados")}
          </p>
          <div className="app-table-wrap">
            <table className="app-table">
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Área</th>
                  <th>Editora</th>
                  <th>Ano</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {livros.map((livro) => (
                  <tr key={livro.id}>
                    <td>
                      <Link to={`/livros/${livro.id}`} className="livro-link"><strong>{livro.titulo}</strong></Link>
                      <small>{livro.autor}</small>
                    </td>
                    <td><span className="app-chip">{livro.area_conhecimento}</span></td>
                    <td>{livro.editora || "—"}</td>
                    <td>{livro.ano_publicacao || "—"}</td>
                    <td>
                      <div className="app-row-actions">
                        <button type="button" className="app-icon-button" aria-label={`Editar ${livro.titulo}`} title="Editar" onClick={() => { setAviso(""); setEditando(livro); }}>
                          <Pencil size={16} aria-hidden="true" />
                        </button>
                        <button type="button" className="app-icon-button is-danger" aria-label={`Excluir ${livro.titulo}`} title="Excluir" onClick={() => { setAviso(""); setExcluindo(livro); }}>
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {novo && (
        <Modal titulo="Cadastrar livro" onClose={fechar}>
          <form onSubmit={salvar}>
            <div className="app-form-grid">
              <Campo rotulo="Título" largo required value={novo.titulo} onChange={mudar("titulo")} />
              <Campo rotulo="Autor" required value={novo.autor} onChange={mudar("autor")} />
              <Campo rotulo="Área de conhecimento" required placeholder="Ex.: Literatura" value={novo.area_conhecimento} onChange={mudar("area_conhecimento")} />
              <Campo rotulo="Editora" required value={novo.editora} onChange={mudar("editora")} />
              <Campo rotulo="Ano de publicação" required type="number" min="1" max={new Date().getFullYear()} value={novo.ano_publicacao} onChange={mudar("ano_publicacao")} />
              <CampoLicenca value={novo.licenca} onChange={mudar("licenca")} />
              <Campo
                rotulo="Arquivo do livro (PDF)"
                largo
                required
                type="file"
                accept="application/pdf,.pdf"
                onChange={mudar("arquivo")}
                dica="Tamanho máximo de 50 MB."
              />
            </div>
            <p className="app-message" role="alert">{erroFormulario}</p>
            <div className="app-form-actions">
              <button type="button" className="app-button app-button-ghost" onClick={fechar}>Cancelar</button>
              <button type="submit" className="app-button" disabled={enviando}>
                {enviando ? "Enviando…" : "Cadastrar livro"}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {editando && <EditarLivroModal livro={editando} onClose={fecharEdicao} onSalvo={salvo} />}
      {excluindo && <ExcluirLivroModal livro={excluindo} onClose={fecharExclusao} onExcluido={excluido} />}
    </AppLayout>
  );
}
