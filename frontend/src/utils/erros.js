// Traduz um erro do Axios em uma mensagem para o usuário,
// aproveitando o "detail" devolvido pela API quando existir.
export function mensagemDeErro(error, padrao = "Não foi possível concluir a operação.") {
  if (!error?.response) {
    return error?.code === "ECONNABORTED"
      ? "O servidor demorou para responder. Tente novamente."
      : "Não foi possível conectar ao servidor. Confira sua conexão e tente novamente.";
  }
  const detail = error.response.data?.detail;
  if (typeof detail === "string" && detail) return detail;
  // Erros de validação: as mensagens escritas pela API vêm com o prefixo
  // "Value error"; as automáticas vêm em inglês e são trocadas por uma genérica.
  if (Array.isArray(detail) && detail[0]) {
    const mensagem = String(detail[0].msg || "");
    if (mensagem.startsWith("Value error, ")) return mensagem.replace("Value error, ", "");
    const campo = Array.isArray(detail[0].loc) ? detail[0].loc.at(-1) : "";
    if (campo === "email") return "Informe um e-mail válido.";
    return campo ? `Confira o campo "${campo}".` : "Confira os dados informados.";
  }
  if (error.response.status === 403) return "Você não tem permissão para esta ação.";
  if (error.response.status === 413) return "O arquivo deve ter no máximo 50 MB.";
  return padrao;
}

export function formatarTamanho(bytes) {
  if (!bytes) return "—";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}
