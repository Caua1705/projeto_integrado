import api from "../utils/axios";

// RN006: origem do livro, validada pelo administrador no cadastro
export const ORIGENS = [
  { valor: "DOMINIO_PUBLICO", rotulo: "Domínio público" },
  { valor: "LICENCA_ABERTA", rotulo: "Licença aberta" },
  { valor: "AUTORIZACAO_DO_AUTOR", rotulo: "Autorização do detentor dos direitos" },
];

export async function listarLivros(signal) {
  const response = await api.get("/livros", { signal });
  return response.data;
}

// O cadastro vai como multipart/form-data, por causa do arquivo PDF.
// Sem limite de tempo: o upload pode demorar em conexões lentas.
export async function cadastrarLivro(valores) {
  const dados = new FormData();
  dados.append("titulo", valores.titulo.trim());
  dados.append("autor", valores.autor.trim());
  dados.append("area_conhecimento", valores.area_conhecimento.trim());
  dados.append("origem", valores.origem);
  dados.append("editora", valores.editora.trim());
  if (String(valores.ano_publicacao).trim()) {
    dados.append("ano_publicacao", String(valores.ano_publicacao).trim());
  }
  dados.append("arquivo", valores.arquivo);
  const response = await api.post("/livros", dados, { timeout: 0 });
  return response.data;
}
