import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import AppLayout from "../components/AppLayout";
import Campo from "../components/Campo";
import Modal from "../components/Modal";
import { ORIGENS, cadastrarLivro, listarLivros } from "../services/livros";
import { formatarTamanho, mensagemDeErro } from "../utils/erros";

const TAMANHO_MAXIMO = 50 * 1024 * 1024; // RN008

const livroVazio = {
  titulo: "",
  autor: "",
  area_conhecimento: "",
  editora: "",
  ano_publicacao: "",
  origem: "",
  arquivo: null,
};

// Cadastro de livros com upload do PDF, restrito ao administrador (RF002, RN007).
// Edição, pesquisa e exclusão entram na próxima entrega.
export default function AdminLivros() {
  const [livros, setLivros] = useState(null);
  const [erro, setErro] = useState("");
  const [novo, setNovo] = useState(null); // null = formulário fechado
  const [erroFormulario, setErroFormulario] = useState("");
  const [enviando, setEnviando] = useState(false);

  const carregar = useCallback(
    (signal) =>
      listarLivros(signal)
        .then((dados) => {
          setLivros(dados);
          setErro("");
        })
        .catch((error) => {
          if (!signal?.aborted) setErro(mensagemDeErro(error, "Não foi possível carregar o acervo."));
        }),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    carregar(controller.signal);
    return () => controller.abort();
  }, [carregar]);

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
      await cadastrarLivro(novo);
      fechar();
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
        <button type="button" className="app-button" onClick={() => setNovo(livroVazio)}>
          <Plus size={18} aria-hidden="true" />
          Cadastrar livro
        </button>
      </div>

      <p className="app-message" role="alert">{erro}</p>
      {livros === null && !erro && <p className="app-count">Carregando…</p>}

      {livros?.length === 0 && (
        <div className="app-empty">
          <strong>Nenhum livro cadastrado ainda.</strong>
          Cadastre o primeiro livro do acervo enviando o arquivo em PDF.
        </div>
      )}

      {livros?.length > 0 && (
        <>
          <p className="app-count" role="status">
            {livros.length} {livros.length === 1 ? "livro cadastrado" : "livros cadastrados"}
          </p>
          <div className="app-table-wrap">
            <table className="app-table">
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Área</th>
                  <th>Editora</th>
                  <th>Ano</th>
                  <th>Arquivo</th>
                </tr>
              </thead>
              <tbody>
                {livros.map((livro) => (
                  <tr key={livro.id}>
                    <td>
                      <strong>{livro.titulo}</strong>
                      <small>{livro.autor}</small>
                    </td>
                    <td><span className="app-chip">{livro.area_conhecimento}</span></td>
                    <td>{livro.editora || "—"}</td>
                    <td>{livro.ano_publicacao || "—"}</td>
                    <td>{formatarTamanho(livro.arquivo_tamanho)}</td>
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
              <Campo rotulo="Editora" value={novo.editora} onChange={mudar("editora")} />
              <Campo rotulo="Ano de publicação" type="number" min="1" max={new Date().getFullYear()} value={novo.ano_publicacao} onChange={mudar("ano_publicacao")} />
              <Campo
                rotulo="Origem do livro"
                largo
                required
                value={novo.origem}
                onChange={mudar("origem")}
                opcoes={[{ valor: "", rotulo: "Selecione a origem" }, ...ORIGENS]}
                dica="Só podem entrar no acervo livros em domínio público, com licença aberta ou com autorização do detentor dos direitos."
              />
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
    </AppLayout>
  );
}
