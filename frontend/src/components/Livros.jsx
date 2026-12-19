import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, LoaderCircle } from "lucide-react";
import Campo from "./Campo";
import Modal from "./Modal";
import { LICENCAS, atualizarLivro, camposAlterados, excluirLivro } from "../services/livros";
import { mensagemDeErro } from "../utils/erros";
import livroArcosVermelho from "../assets/livro-arcos-vermelho.webp";
import livroFolhasVerde from "../assets/livro-folhas-verde.webp";
import livroGeometricoAzul from "../assets/livro-geometrico-azul.webp";
import livroTipografiaBege from "../assets/livro-tipografia-bege.webp";
import livroOndasTurquesa from "../assets/livro-ondas-turquesa.webp";
import livroVerdeLaranjaTopo from "../assets/livro-verde-laranja-topo.webp";

const CAPAS = [
  livroTipografiaBege,
  livroGeometricoAzul,
  livroFolhasVerde,
  livroArcosVermelho,
  livroOndasTurquesa,
  livroVerdeLaranjaTopo,
];

// A API não guarda capas: cada livro recebe uma das ilustrações da casa, sempre a mesma.
export function CapaLivro({ livro, className = "" }) {
  return (
    <div className={`livro-capa ${className}`}>
      <img src={CAPAS[livro.id % CAPAS.length]} alt="" loading="lazy" />
    </div>
  );
}

// Ícone que dá lugar a um indicador de carregamento, com desfoque na troca.
export function IconeTroca({ icone: Icone, carregando }) {
  return (
    <span className="icone-troca" aria-hidden="true">
      <Icone size={17} className={carregando ? "is-off" : ""} />
      <LoaderCircle size={17} className={carregando ? "app-spin" : "is-off"} />
    </span>
  );
}

export function BotaoFavorito({ ativo, ocupado, onClick, comTexto = false, titulo = "" }) {
  const rotulo = ativo ? "Remover dos favoritos" : "Adicionar aos favoritos";
  return (
    <button
      type="button"
      className={comTexto ? `app-button app-button-ghost livro-fav-texto${ativo ? " is-on" : ""}` : `livro-fav${ativo ? " is-on" : ""}`}
      aria-pressed={ativo}
      aria-label={comTexto ? undefined : titulo ? `${rotulo}: ${titulo}` : rotulo}
      title={rotulo}
      disabled={ocupado}
      onClick={onClick}
    >
      <Heart size={comTexto ? 17 : 18} aria-hidden="true" fill={ativo ? "currentColor" : "none"} />
      {comTexto && (ativo ? "Favorito" : "Favoritar")}
    </button>
  );
}

export function CartaoLivro({ livro, favorito, ocupado, onFavoritar }) {
  return (
    <article className="livro-card">
      <Link to={`/livros/${livro.id}`} className="livro-card-link">
        <CapaLivro livro={livro} />
        <div className="livro-card-texto">
          <span className="app-chip">{livro.area_conhecimento}</span>
          <h3>{livro.titulo}</h3>
          <p>{livro.autor}</p>
        </div>
      </Link>
      <BotaoFavorito ativo={favorito} ocupado={ocupado} titulo={livro.titulo} onClick={() => onFavoritar(livro)} />
    </article>
  );
}

const paraFormulario = (livro) => ({
  titulo: livro.titulo,
  autor: livro.autor,
  area_conhecimento: livro.area_conhecimento,
  editora: livro.editora,
  ano_publicacao: String(livro.ano_publicacao),
  licenca: livro.licenca || "",
});

// Campo de licença (RN006), usado no cadastro e na edição.
// Na edição é opcional: a API ainda não devolve a licença, então o campo vem
// vazio, e vazio significa "não alterar".
export function CampoLicenca({ value, onChange, opcional = false }) {
  return (
    <Campo
      rotulo="Licença"
      largo
      required={!opcional}
      value={value}
      onChange={onChange}
      opcoes={[{ valor: "", rotulo: opcional ? "Manter como está" : "Selecione a licença do livro" }, ...LICENCAS]}
      dica="Só podem entrar no acervo obras em domínio público ou com licença que permita a distribuição."
    />
  );
}

// Edição dos dados do livro (o PDF não muda). Só os campos alterados vão para a API.
export function EditarLivroModal({ livro, onClose, onSalvo }) {
  const [valores, setValores] = useState(() => paraFormulario(livro));
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const mudar = (campo) => (event) => {
    setValores((atual) => ({ ...atual, [campo]: event.target.value }));
    setErro("");
  };

  const salvar = async (event) => {
    event.preventDefault();
    const vazio = ["titulo", "autor", "area_conhecimento", "editora"].find((campo) => !valores[campo].trim());
    if (vazio) {
      setErro("Preencha todos os campos.");
      return;
    }
    const ano = Number(valores.ano_publicacao);
    if (!Number.isInteger(ano) || ano < 1 || ano > new Date().getFullYear()) {
      setErro("Informe um ano de publicação válido.");
      return;
    }
    const dados = camposAlterados(valores, livro);
    if (Object.keys(dados).length === 0) {
      onClose();
      return;
    }
    setEnviando(true);
    try {
      onSalvo(await atualizarLivro(livro.id, dados));
    } catch (error) {
      setErro(mensagemDeErro(error, "Não foi possível salvar as alterações."));
      setEnviando(false);
    }
  };

  return (
    <Modal titulo="Editar livro" onClose={onClose}>
      <form onSubmit={salvar}>
        <div className="app-form-grid">
          <Campo rotulo="Título" largo required value={valores.titulo} onChange={mudar("titulo")} />
          <Campo rotulo="Autor" required value={valores.autor} onChange={mudar("autor")} />
          <Campo rotulo="Área de conhecimento" required value={valores.area_conhecimento} onChange={mudar("area_conhecimento")} />
          <Campo rotulo="Editora" required value={valores.editora} onChange={mudar("editora")} />
          <Campo rotulo="Ano de publicação" required type="number" min="1" max={new Date().getFullYear()} value={valores.ano_publicacao} onChange={mudar("ano_publicacao")} />
          <CampoLicenca opcional value={valores.licenca} onChange={mudar("licenca")} />
        </div>
        <p className="app-message" role="alert">{erro}</p>
        <div className="app-form-actions">
          <button type="button" className="app-button app-button-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="app-button" disabled={enviando}>
            {enviando ? "Salvando…" : "Salvar alterações"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function ExcluirLivroModal({ livro, onClose, onExcluido }) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const excluir = useCallback(async () => {
    setEnviando(true);
    try {
      await excluirLivro(livro.id);
      onExcluido(livro);
    } catch (error) {
      setErro(mensagemDeErro(error, "Não foi possível excluir o livro."));
      setEnviando(false);
    }
  }, [livro, onExcluido]);

  return (
    <Modal titulo="Excluir livro" estreito onClose={onClose}>
      <p>
        Excluir <strong>{livro.titulo}</strong> do acervo? O arquivo PDF também será apagado e o
        livro sairá dos favoritos de todos os leitores. Esta ação não pode ser desfeita.
      </p>
      <p className="app-message" role="alert">{erro}</p>
      <div className="app-form-actions">
        <button type="button" className="app-button app-button-ghost" onClick={onClose}>Cancelar</button>
        <button type="button" className="app-button app-button-danger" disabled={enviando} onClick={excluir}>
          {enviando ? "Excluindo…" : "Excluir livro"}
        </button>
      </div>
    </Modal>
  );
}
