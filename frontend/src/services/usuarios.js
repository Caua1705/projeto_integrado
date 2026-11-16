import api from "../utils/axios";

const digitos = (valor = "") => valor.replace(/\D/g, "");

export const PERFIS = [
  { valor: "ALUNO", rotulo: "Aluno" },
  { valor: "PROFESSOR", rotulo: "Professor" },
  { valor: "ADMINISTRADOR", rotulo: "Administrador" },
];

export const rotuloPerfil = (valor) =>
  PERFIS.find((perfil) => perfil.valor === valor)?.rotulo || valor;

// ---------- O próprio usuário ----------

// Envia só os campos que mudaram em relação ao cadastro atual
function alterados(valores, original) {
  const dados = {
    nome: valores.nome.trim().replace(/\s+/g, " "),
    cpf: digitos(valores.cpf),
    telefone: digitos(valores.telefone),
    email: valores.email.trim(),
  };
  if (valores.perfil) dados.perfil = valores.perfil;
  if (!original) return dados;
  return Object.fromEntries(
    Object.entries(dados).filter(([campo, valor]) => valor !== (original[campo] ?? "")),
  );
}

export async function atualizarMeusDados(valores, original) {
  const response = await api.patch("/usuarios/eu", alterados(valores, original));
  return response.data;
}

export async function trocarMinhaSenha(senhaAtual, novaSenha) {
  await api.patch("/usuarios/eu", { senha: novaSenha, senha_atual: senhaAtual });
}

export async function desativarMinhaConta(senha) {
  await api.post("/usuarios/eu/desativar", { senha });
}

// ---------- Administração ----------

export async function listarUsuarios(filtros = {}, signal) {
  const params = Object.fromEntries(Object.entries(filtros).filter(([, valor]) => valor !== ""));
  const response = await api.get("/usuarios", { params, signal });
  return response.data;
}

export async function salvarUsuario(id, valores, original) {
  const dados = alterados(valores, id ? original : null);
  if (valores.senha) dados.senha = valores.senha;
  const response = id ? await api.patch(`/usuarios/${id}`, dados) : await api.post("/usuarios", dados);
  return response.data;
}

export async function definirUsuarioAtivo(id, ativo) {
  const response = await api.patch(`/usuarios/${id}`, { ativo });
  return response.data;
}

export async function excluirUsuario(id) {
  await api.delete(`/usuarios/${id}`);
}
