import test from "node:test";
import assert from "node:assert/strict";
import { lerRecursos } from "../src/utils/recursos.js";
import { tituloDaRota } from "../src/utils/titulos.js";

test("telas sem backend ficam escondidas por padrão", () => {
  assert.deepEqual(lerRecursos(undefined), { painel: false, recuperacao: false, usuarios: false });
});

test("a lista religa só as telas citadas", () => {
  assert.deepEqual(lerRecursos("painel, Usuarios"), { painel: true, recuperacao: false, usuarios: true });
});

test("cada tela tem o próprio título", () => {
  assert.equal(tituloDaRota("/"), "Biblioteca Virtual");
  assert.equal(tituloDaRota("/acervo/"), "Acervo | Biblioteca Virtual");
  assert.equal(tituloDaRota("/admin/usuarios"), "Usuários | Biblioteca Virtual");
});
