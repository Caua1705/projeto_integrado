// Telas prontas no front que dependem de rotas que o backend ainda não tem.
// Ficam escondidas até a rota existir. Para ligar, liste os nomes separados
// por vírgula no .env do front e reinicie (ou refaça o build):
//
//   VITE_RECURSOS=painel,recuperacao,usuarios
//
//   painel       GET  /relatorios/ranking
//   recuperacao  POST /auth/esqueci-senha e POST /auth/redefinir-senha
//   usuarios     PUT  /usuarios/{id}  (mudar perfil, desativar e reativar)
export function lerRecursos(texto = "") {
  const ligados = new Set(texto.split(",").map((nome) => nome.trim().toLowerCase()));
  return Object.freeze({
    painel: ligados.has("painel"),
    recuperacao: ligados.has("recuperacao"),
    usuarios: ligados.has("usuarios"),
  });
}

export const recursos = lerRecursos(import.meta.env?.VITE_RECURSOS);
