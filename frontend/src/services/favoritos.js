import api from "../utils/axios";

// O usuário vem do token: nenhuma rota recebe o id dele.

// Cada favorito vem como { id, livro: {...} }; aqui devolvemos só os livros.
export async function listarFavoritos(signal) {
  const response = await api.get("/favoritos", { signal });
  return response.data.map((favorito) => favorito.livro);
}

// A API responde 400 quando o livro já está nos favoritos: o resultado é o mesmo.
export async function favoritar(livroId) {
  try {
    await api.post(`/favoritos/${livroId}`);
  } catch (error) {
    if (error?.response?.status !== 400) throw error;
  }
}

// A API responde 404 quando o livro não está nos favoritos: o resultado é o mesmo.
// (Se o livro não existir mais, a lista é recarregada pela tela.)
export async function desfavoritar(livroId) {
  try {
    await api.delete(`/favoritos/${livroId}`);
  } catch (error) {
    if (error?.response?.status !== 404) throw error;
  }
}
