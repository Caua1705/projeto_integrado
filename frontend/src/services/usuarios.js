import api from "../utils/axios";
import { tokenStore } from "../utils/session.js";

const digitos = (valor = "") => valor.replace(/\D/g, "");

export const PERFIS = [
  { valor: "ALUNO", rotulo: "Aluno" },
  { valor: "PROFESSOR", rotulo: "Professor" },
  { valor: "ADMINISTRADOR", rotulo: "Administrador" },
];

export const rotuloPerfil = (valor) =>
  PERFIS.find((perfil) => perfil.valor === valor)?.rotulo || valor;

// ---------- O próprio usuário ----------

// A API aceita nome, telefone e e-mail. Só vão os campos que mudaram.
export async function atualizarMeusDados(valores, original) {
  const dados = {
    nome: valores.nome.trim().replace(/\s+/g, " "),
    telefone: digitos(valores.telefone),
    email: valores.email.trim(),
  };
  const alterados = Object.fromEntries(
    Object.entries(dados).filter(([campo, valor]) => valor !== (original[campo] ?? "")),
  );
  const response = await api.put("/usuarios/eu", alterados);
  return response.data;
}

// A API responde 401 tanto para senha errada quanto para sessão expirada.
// O 401 é tratado aqui para que a senha errada não derrube a sessão.
export async function desativarMinhaConta(senha) {
  const response = await api.post(
    "/usuarios/eu/desativar",
    { senha },
    { validateStatus: (status) => (status >= 200 && status < 300) || status === 401 },
  );
  if (response.status !== 401) return;
  if (!String(response.data?.detail || "").toLowerCase().includes("senha")) {
    tokenStore.clear("expired");
  }
  throw Object.assign(new Error("SENHA_INVALIDA"), {
    response: { status: 401, data: { detail: "Senha incorreta." } },
  });
}

// ---------- Administração ----------

// Com texto, usa a pesquisa da API (nome ou e-mail); sem texto, lista todos.
export async function listarUsuarios(texto = "", signal) {
  const termo = texto.trim();
  const response = termo
    ? await api.get("/usuarios/pesquisar", { params: { texto: termo }, signal })
    : await api.get("/usuarios", { signal });
  return response.data;
}

export async function excluirUsuario(id) {
  await api.delete(`/usuarios/${id}`);
}

// Reativar ou desativar a conta e mudar o perfil de outro usuário (RN005).
// Só vão os campos enviados: { ativo } e/ou { perfil }.
export async function atualizarUsuario(id, dados) {
  const response = await api.put(`/usuarios/${id}`, dados);
  return response.data;
}
