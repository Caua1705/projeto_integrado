import test from "node:test";
import assert from "node:assert/strict";
import {
  maskCpf,
  maskPhone,
  validCpf,
  validateRegistration,
  registrationError,
} from "../src/utils/registration.js";

const valido = {
  nome: "Maria da Silva",
  cpf: "529.982.247-25",
  telefone: "(85) 99999-1234",
  email: "maria@exemplo.com",
  senha: "segredo123",
  confirmacao: "segredo123",
};

test("máscara de CPF formata e limita a 11 dígitos", () => {
  assert.equal(maskCpf("52998224725"), "529.982.247-25");
  assert.equal(maskCpf("529982247259999"), "529.982.247-25");
  assert.equal(maskCpf("abc529"), "529");
});

test("máscara de telefone aceita fixo e celular", () => {
  assert.equal(maskPhone("8532221111"), "(85) 3222-1111");
  assert.equal(maskPhone("85999991234"), "(85) 99999-1234");
  assert.equal(maskPhone(""), "");
});

test("CPF válido passa e inválido ou repetido é recusado", () => {
  assert.equal(validCpf("529.982.247-25"), true);
  assert.equal(validCpf("529.982.247-24"), false);
  assert.equal(validCpf("111.111.111-11"), false);
  assert.equal(validCpf("123"), false);
});

test("formulário completo não tem erros", () => {
  assert.deepEqual(validateRegistration(valido), {});
});

test("formulário incompleto aponta cada campo", () => {
  const erros = validateRegistration({
    nome: "Maria",
    cpf: "123",
    telefone: "999",
    email: "maria@",
    senha: "",
    confirmacao: "",
  });
  assert.deepEqual(Object.keys(erros).sort(), [
    "confirmacao", "cpf", "email", "nome", "senha", "telefone",
  ]);
});

test("senhas diferentes são recusadas", () => {
  const erros = validateRegistration({ ...valido, confirmacao: "outra" });
  assert.equal(erros.confirmacao, "As senhas precisam ser iguais.");
});

test("e-mail duplicado vindo da API marca o campo e-mail", () => {
  const { fields } = registrationError({
    response: { status: 400, data: { detail: "E-mail já cadastrado" } },
  });
  assert.equal(fields.email, "Este e-mail já está cadastrado.");
});

test("falha de rede e erro 500 viram mensagens gerais", () => {
  assert.match(registrationError({}).message, /conectar/);
  assert.match(
    registrationError({ response: { status: 500, data: {} } }).message,
    /indisponível/,
  );
});
