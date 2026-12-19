import api from "../utils/axios";
import { lerErroDeArquivo, salvarArquivo } from "../utils/arquivos";

// RN006: só entram no acervo obras em domínio público ou com licença que
// permita a distribuição. O administrador informa qual é o caso no cadastro.
export const LICENCAS = [
  { valor: "DOMINIO_PUBLICO", rotulo: "Domínio público" },
  { valor: "CREATIVE_COMMONS", rotulo: "Licença Creative Commons" },
  { valor: "AUTORIZADO", rotulo: "Distribuição autorizada pelo autor ou editora" },
];

export const rotuloLicenca = (valor) =>
  LICENCAS.find((licenca) => licenca.valor === valor)?.rotulo || valor;

// ---------- Consulta (qualquer usuário logado) ----------

// Filtros opcionais: titulo, autor, area_conhecimento. Só vão os preenchidos.
export async function listarLivros(filtros = {}, signal) {
  const params = Object.fromEntries(
    Object.entries(filtros)
      .map(([campo, valor]) => [campo, String(valor ?? "").trim()])
      .filter(([, valor]) => valor),
  );
  const response = await api.get("/livros", { params, signal });
  return response.data;
}

export async function buscarLivro(id, signal) {
  const response = await api.get(`/livros/${id}`, { signal });
  return response.data;
}

// A API devolve o PDF, não JSON. Sem limite de tempo: o arquivo pode ser grande.
export async function baixarLivro(livro) {
  try {
    const response = await api.get(`/livros/${livro.id}/download`, {
      responseType: "blob",
      timeout: 0,
    });
    salvarArquivo(response.data, `${livro.titulo}.pdf`);
  } catch (error) {
    throw await lerErroDeArquivo(error);
  }
}

// ---------- Acervo (só administrador) ----------

// O cadastro vai como multipart/form-data, por causa do arquivo PDF.
// Sem limite de tempo: o upload pode demorar em conexões lentas.
export async function cadastrarLivro(valores) {
  const dados = new FormData();
  dados.append("titulo", valores.titulo.trim());
  dados.append("autor", valores.autor.trim());
  dados.append("area_conhecimento", valores.area_conhecimento.trim());
  dados.append("editora", valores.editora.trim());
  dados.append("ano_publicacao", String(valores.ano_publicacao).trim());
  dados.append("licenca", valores.licenca);
  // A API confere o tipo do arquivo; alguns sistemas não informam o tipo de um .pdf
  const { arquivo } = valores;
  dados.append(
    "arquivo",
    arquivo.type === "application/pdf"
      ? arquivo
      : new File([arquivo], arquivo.name, { type: "application/pdf" }),
  );
  const response = await api.post("/livros", dados, { timeout: 0 });
  return response.data;
}

// A API só altera os campos enviados, então só vão os que mudaram.
export function camposAlterados(valores, original) {
  const dados = {
    titulo: valores.titulo.trim(),
    autor: valores.autor.trim(),
    area_conhecimento: valores.area_conhecimento.trim(),
    editora: valores.editora.trim(),
    ano_publicacao: Number(valores.ano_publicacao),
    licenca: valores.licenca,
  };
  return Object.fromEntries(
    Object.entries(dados).filter(([campo, valor]) => valor !== "" && valor !== original[campo]),
  );
}

export async function atualizarLivro(id, dados) {
  const response = await api.put(`/livros/${id}`, dados);
  return response.data;
}

// Exclui o livro e o PDF dele.
export async function excluirLivro(id) {
  await api.delete(`/livros/${id}`);
}

export async function emitirRelatorioAcervo() {
  try {
    const response = await api.get("/relatorios/acervo", { responseType: "blob", timeout: 0 });
    const data = new Date().toISOString().slice(0, 10);
    salvarArquivo(response.data, `relatorio_acervo_${data}.pdf`);
  } catch (error) {
    throw await lerErroDeArquivo(error);
  }
}
