import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Eye, RefreshCw } from "lucide-react";
import AppLayout from "../components/AppLayout";
import { IconeTroca } from "../components/Livros";
import { buscarRanking } from "../services/relatorios";
import { mensagemDeErro } from "../utils/erros";

const formatar = new Intl.NumberFormat("pt-BR");

// Ranking em barras horizontais: uma barra por livro, do maior para o menor.
// O comprimento é relativo ao primeiro colocado; o número exato fica ao lado.
function Ranking({ titulo, icone: Icone, unidade, itens, vazio }) {
  const maior = Math.max(1, ...itens.map((item) => item.total));
  return (
    <section className="app-card painel-card" aria-labelledby={`painel-${unidade}`}>
      <h2 id={`painel-${unidade}`}>
        <Icone size={18} aria-hidden="true" />
        {titulo}
      </h2>
      {itens.length === 0 ? (
        <p className="painel-vazio">{vazio}</p>
      ) : (
        <ol className="painel-lista">
          {itens.map((item, posicao) => {
            const rotulo = `${formatar.format(item.total)} ${item.total === 1 ? unidade.replace(/s$/, "") : unidade}`;
            return (
              <li key={item.id} className="painel-item" title={`${item.titulo}: ${rotulo}`}>
                <span className="painel-posicao" aria-hidden="true">{posicao + 1}</span>
                <div className="painel-corpo">
                  <div className="painel-texto">
                    <Link to={`/livros/${item.id}`} className="painel-titulo">{item.titulo}</Link>
                    <span className="painel-autor">{item.autor}</span>
                  </div>
                  <div className="painel-barra-linha">
                    <div className="painel-trilha" aria-hidden="true">
                      <div className="painel-barra" style={{ width: `${(item.total / maior) * 100}%` }} />
                    </div>
                    <span className="painel-valor">{rotulo}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

// Painel do administrador (RF004): os 10 livros mais visualizados e os 10 mais baixados.
export default function AdminPainel() {
  const [ranking, setRanking] = useState(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback((signal) => {
    setCarregando(true);
    return buscarRanking(10, signal)
      .then((dados) => {
        setRanking(dados);
        setErro("");
      })
      .catch((error) => {
        if (!signal?.aborted) setErro(mensagemDeErro(error, "Não foi possível carregar o painel."));
      })
      .finally(() => {
        if (!signal?.aborted) setCarregando(false);
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    carregar(controller.signal);
    return () => controller.abort();
  }, [carregar]);

  return (
    <AppLayout>
      <div className="app-page-header">
        <div>
          <span className="app-eyebrow">Administração</span>
          <h1 className="app-title">Painel de <em>leitura.</em></h1>
          <p className="app-subtitle">Os livros mais procurados do acervo, contados a partir de cada acesso.</p>
        </div>
        <button type="button" className="app-button app-button-ghost" onClick={() => carregar()} disabled={carregando}>
          <IconeTroca icone={RefreshCw} carregando={carregando} />
          Atualizar
        </button>
      </div>

      <p className="app-message" role="alert">{erro}</p>
      {ranking === null && !erro && <p className="app-count">Carregando…</p>}

      {ranking && (
        <div className="painel-grid">
          <Ranking
            titulo="Mais visualizados"
            icone={Eye}
            unidade="visualizações"
            itens={ranking.mais_visualizados}
            vazio="Nenhuma visualização registrada ainda."
          />
          <Ranking
            titulo="Mais baixados"
            icone={Download}
            unidade="downloads"
            itens={ranking.mais_baixados}
            vazio="Nenhum download registrado ainda."
          />
        </div>
      )}
    </AppLayout>
  );
}
