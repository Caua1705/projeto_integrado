export const NOME_DO_SITE = "Biblioteca Virtual";

const TITULOS = {
  "/login": "Entrar",
  "/cadastro": "Criar conta",
  "/esqueci-senha": "Recuperar senha",
  "/redefinir-senha": "Redefinir senha",
  "/biblioteca": "Início",
  "/acervo": "Acervo",
  "/favoritos": "Favoritos",
  "/conta": "Minha conta",
  "/admin/livros": "Gerenciar acervo",
  "/admin/usuarios": "Usuários",
  "/admin/painel": "Painel de leitura",
};

export const montarTitulo = (titulo) => (titulo ? `${titulo} | ${NOME_DO_SITE}` : NOME_DO_SITE);

// Título da aba para cada endereço. A página do livro e a de endereço
// inexistente definem o próprio título.
export function tituloDaRota(caminho) {
  const limpo = caminho.replace(/\/+$/, "") || "/";
  return montarTitulo(TITULOS[limpo] || (limpo.startsWith("/livros/") ? "Livro" : ""));
}
