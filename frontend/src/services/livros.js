import api from "../utils/axios";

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
  dados.append("editora", valores.editora.trim());
  dados.append("ano_publicacao", String(valores.ano_publicacao).trim());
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
