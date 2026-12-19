// Oferece um arquivo recebido da API para o usuário salvar.
export function salvarArquivo(blob, nome) {
  const seguro = nome.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim() || "arquivo.pdf";
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = seguro;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Dá tempo para o navegador começar o download antes de liberar a memória
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

// Com responseType "blob", até a resposta de erro chega como arquivo.
// Converte o corpo de volta para JSON para que o "detail" da API apareça.
export async function lerErroDeArquivo(error) {
  const corpo = error?.response?.data;
  if (typeof Blob !== "undefined" && corpo instanceof Blob) {
    try {
      error.response.data = JSON.parse(await corpo.text());
    } catch {
      error.response.data = {};
    }
  }
  return error;
}
