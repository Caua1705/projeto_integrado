import api from "../utils/axios";

export async function loginWithPassword({ email, password }, signal) {
  const response = await api.post(
    "/auth/login",
    {
      email: email.trim(),
      senha: password,
    },
    { signal },
  );

  return response.data;
}

export async function currentUser(signal) {
  const response = await api.get("/usuarios/eu", { signal });
  return response.data;
}

export async function registerStudent(values, signal) {
  const payload = {
    nome: values.nome.trim().replace(/\s+/g, " "),
    cpf: values.cpf.replace(/\D/g, ""),
    telefone: values.telefone.replace(/\D/g, ""),
    email: values.email.trim(),
    senha: values.senha,
  };

  return api.post("/auth/registrar", payload, { signal });
}

// ---------- Recuperação de senha (RF011) ----------

// A API responde sempre do mesmo jeito, exista ou não a conta, para não revelar
// quais e-mails estão cadastrados. Ela envia o link com o token por e-mail.
export async function solicitarRecuperacao(email, signal) {
  const response = await api.post("/auth/esqueci-senha", { email: email.trim() }, { signal });
  return response.data;
}

// O token vem no link do e-mail (/redefinir-senha?token=...).
export async function redefinirSenha({ token, senha }, signal) {
  const response = await api.post("/auth/redefinir-senha", { token, nova_senha: senha }, { signal });
  return response.data;
}
