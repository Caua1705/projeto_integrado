import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import Campo from "../components/Campo";
import { CartaoLivro } from "../components/Livros";
import useFavoritos from "../hooks/useFavoritos";
import { listarLivros } from "../services/livros";
import { mensagemDeErro } from "../utils/erros";

const FILTROS = ["titulo", "autor", "area_conhecimento"];

// Consulta ao acervo (RF003): busca por título, autor e área de conhecimento.
// Os filtros ficam no endereço da página, para voltar à mesma busca depois.
export default function Acervo() {
  const [busca, setBusca] = useSearchParams();
  const filtros = Object.fromEntries(FILTROS.map((campo) => [campo, busca.get(campo) || ""]));
  const [livros, setLivros] = useState(null);
  const [areas, setAreas] = useState([]);
  const [erro, setErro] = useState("");
  const favoritos = useFavoritos();
  const chave = busca.toString();

  // As áreas do filtro saem do acervo completo
  useEffect(() => {
    const controller = new AbortController();
    listarLivros({}, controller.signal)
      .then((todos) => {
        const nomes = new Map();
        todos.forEach(({ area_conhecimento: area }) => {
          const limpa = area.trim();
          if (limpa && !nomes.has(limpa.toLowerCase())) nomes.set(limpa.toLowerCase(), limpa);
        });
        setAreas([...nomes.values()].sort((a, b) => a.localeCompare(b, "pt-BR")));
      })
      .catch(() => {}); // Sem as áreas, o filtro só mostra "Todas"
    return () => controller.abort();
  }, []);

  // Pequeno atraso para não consultar a API a cada tecla
  useEffect(() => {
    const controller = new AbortController();
    const atuais = Object.fromEntries(new URLSearchParams(chave));
    const espera = setTimeout(() => {
      listarLivros(atuais, controller.signal)
        .then((dados) => {
          setLivros(dados);
          setErro("");
        })
        .catch((error) => {
          if (!controller.signal.aborted) setErro(mensagemDeErro(error, "Não foi possível carregar o acervo."));
        });
    }, 300);
    return () => {
      clearTimeout(espera);
      controller.abort();
    };
  }, [chave]);

  const filtrar = (campo) => (event) => {
    const proxima = new URLSearchParams(busca);
    if (event.target.value) proxima.set(campo, event.target.value);
    else proxima.delete(campo);
    setBusca(proxima, { replace: true });
  };

  const filtrando = FILTROS.some((campo) => filtros[campo].trim());

  return (
    <AppLayout>
      <div className="app-page-header">
        <div>
          <span className="app-eyebrow">Consulta</span>
          <h1 className="app-title">Explore o <em>acervo.</em></h1>
          <p className="app-subtitle">Busque por título, autor ou área e abra um livro para ver os detalhes e baixar.</p>
        </div>
      </div>

      <div className="app-toolbar" role="search">
        <Campo rotulo="Título" type="search" placeholder="Ex.: Dom Casmurro" value={filtros.titulo} onChange={filtrar("titulo")} />
        <Campo rotulo="Autor" type="search" placeholder="Ex.: Machado de Assis" value={filtros.autor} onChange={filtrar("autor")} />
        <Campo
          rotulo="Área de conhecimento"
          value={filtros.area_conhecimento}
          onChange={filtrar("area_conhecimento")}
          opcoes={[
            { valor: "", rotulo: "Todas" },
            ...areas.map((area) => ({ valor: area, rotulo: area })),
            // Mantém a área do endereço mesmo que ela não esteja na lista
            ...(filtros.area_conhecimento && !areas.includes(filtros.area_conhecimento)
              ? [{ valor: filtros.area_conhecimento, rotulo: filtros.area_conhecimento }]
              : []),
          ]}
        />
      </div>

      <p className="app-message" role="alert">{erro || favoritos.erro}</p>
      {livros === null && !erro && <p className="app-count">Carregando…</p>}

      {livros?.length === 0 && (
        <div className="app-empty">
          <strong>{filtrando ? "Nenhum livro encontrado." : "O acervo ainda está vazio."}</strong>
          {filtrando ? "Tente outro título, autor ou área." : "Os livros aparecem aqui assim que forem cadastrados."}
          {filtrando && (
            <div>
              <button type="button" className="app-button app-button-ghost" onClick={() => setBusca({}, { replace: true })}>
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      )}

      {livros?.length > 0 && (
        <>
          <p className="app-count" role="status">
            {livros.length} {livros.length === 1 ? "livro" : "livros"}
            {filtrando ? (livros.length === 1 ? " encontrado" : " encontrados") : " no acervo"}
          </p>
          <div className="livro-grid">
            {livros.map((livro) => (
              <CartaoLivro
                key={livro.id}
                livro={livro}
                favorito={favoritos.ehFavorito(livro.id)}
                ocupado={favoritos.livros === null || favoritos.pendente(livro.id)}
                onFavoritar={favoritos.alternar}
              />
            ))}
          </div>
        </>
      )}
    </AppLayout>
  );
}
