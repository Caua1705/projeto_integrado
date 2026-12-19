import test from "node:test";
import assert from "node:assert/strict";
import { readToken, readUser, loginDestination, authErrorMessage } from "../src/utils/auth.js";
import { createTokenStore, TOKEN_KEY } from "../src/utils/session.js";
import { createAuthSession } from "../src/utils/authSession.js";
import { mensagemDeErro } from "../src/utils/erros.js";

const usuario = { id: 1, nome: "Ana", email: "ana@x.com", perfil: "ALUNO" };
const resposta = (status, data = {}) => Object.assign(new Error("http"), { response: { status, data } });

function memoria() {
  const dados = new Map();
  return {
    getItem: (k) => dados.get(k) ?? null,
    setItem: (k, v) => dados.set(k, v),
    removeItem: (k) => dados.delete(k),
  };
}

test("token só é aceito com access_token e tipo bearer", () => {
  assert.equal(readToken({ access_token: "abc", token_type: "bearer" }), "abc");
  assert.throws(() => readToken({ access_token: "abc", token_type: "basic" }));
  assert.throws(() => readToken({ token_type: "bearer" }));
});

test("perfil desconhecido é rejeitado", () => {
  assert.equal(readUser(usuario).perfil, "ALUNO");
  assert.throws(() => readUser({ ...usuario, perfil: "ROOT" }));
});

test("só administrador volta para /admin depois do login", () => {
  assert.equal(loginDestination("/admin", "ADMINISTRADOR"), "/admin");
  assert.equal(loginDestination("/admin", "ALUNO"), "/biblioteca");
});

test("mensagens de erro do login", () => {
  assert.match(authErrorMessage(resposta(401)), /inválidos/);
  assert.match(authErrorMessage(resposta(403)), /desativada/);
  assert.match(authErrorMessage({}), /conectar/);
});

test("armazenamento guarda só o token e avisa quando limpa", () => {
  const storage = memoria();
  const store = createTokenStore(storage);
  const eventos = [];
  store.subscribe((e) => eventos.push(e.reason));
  store.set("t1");
  assert.equal(storage.getItem(TOKEN_KEY), "t1");
  store.clear("expired");
  assert.equal(store.get(), null);
  assert.deepEqual(eventos, ["expired"]);
});

test("sem armazenamento disponível o token fica em memória", () => {
  const store = createTokenStore(null);
  store.set("t2");
  assert.equal(store.get(), "t2");
});

test("login guarda o token e autentica com o perfil de /usuarios/eu", async () => {
  const store = createTokenStore(memoria());
  const sessao = createAuthSession({
    store,
    loginRequest: async () => ({ access_token: "tok", token_type: "bearer" }),
    userRequest: async () => usuario,
  });
  const user = await sessao.login({ email: "ana@x.com", password: "x" });
  assert.equal(user.perfil, "ALUNO");
  assert.equal(store.get(), "tok");
  assert.equal(sessao.getSnapshot().status, "authenticated");
  sessao.logout();
  assert.equal(store.get(), null);
  assert.equal(sessao.getSnapshot().status, "anonymous");
});

test("login recusado não deixa token salvo", async () => {
  const store = createTokenStore(memoria());
  const sessao = createAuthSession({
    store,
    loginRequest: async () => { throw resposta(401); },
    userRequest: async () => usuario,
  });
  await assert.rejects(sessao.login({ email: "a", password: "b" }));
  assert.equal(store.get(), null);
});

test("token expirado na restauração encerra a sessão", async () => {
  const store = createTokenStore(memoria());
  store.set("velho");
  const sessao = createAuthSession({
    store,
    loginRequest: async () => ({}),
    userRequest: async () => { throw resposta(401); },
  });
  await sessao.start();
  assert.equal(store.get(), null);
  assert.equal(sessao.getSnapshot().reason, "expired");
});

test("falha de rede na restauração mantém o token para tentar de novo", async () => {
  const store = createTokenStore(memoria());
  store.set("tok");
  const sessao = createAuthSession({
    store,
    loginRequest: async () => ({}),
    userRequest: async () => { throw new Error("rede"); },
  });
  await sessao.start();
  assert.equal(store.get(), "tok");
  assert.equal(sessao.getSnapshot().status, "error");
});

test("mensagemDeErro usa o detail da API", () => {
  assert.equal(mensagemDeErro(resposta(400, { detail: "Livro já cadastrado" })), "Livro já cadastrado");
  assert.match(mensagemDeErro(resposta(403)), /permissão/);
});

test("rota que o servidor ainda não tem vira mensagem em português", () => {
  assert.match(mensagemDeErro(resposta(404, { detail: "Not Found" })), /ainda não está disponível/);
  assert.match(mensagemDeErro(resposta(405, { detail: "Method Not Allowed" })), /ainda não está disponível/);
  assert.equal(mensagemDeErro(resposta(404, { detail: "Livro não encontrado" })), "Livro não encontrado");
});
