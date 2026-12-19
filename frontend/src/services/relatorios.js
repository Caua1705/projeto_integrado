import api from "../utils/axios";

// Ranking do painel (RF004): os livros mais visualizados e mais baixados,
// contados a partir dos acessos registrados pela API.
// Resposta: { mais_visualizados: [...], mais_baixados: [...] },
// cada item { id, titulo, autor, area_conhecimento, total }, do maior para o menor.
export async function buscarRanking(limite = 10, signal) {
  const response = await api.get("/relatorios/ranking", { params: { limite }, signal });
  return {
    mais_visualizados: response.data?.mais_visualizados ?? [],
    mais_baixados: response.data?.mais_baixados ?? [],
  };
}
