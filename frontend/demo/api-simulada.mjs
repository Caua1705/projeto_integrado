// API simulada para demonstrar o front sem o backend.
// Segue as mesmas rotas, formatos e erros da API real (FastAPI) e do contrato
// combinado com o backend. Os dados ficam só na memória: reiniciar zera tudo.
import http from "node:http";
import { randomBytes } from "node:crypto";

export const SENHA_DEMO = "demo1234";

// ---------- Dados de exemplo ----------

const usuarios = [
  { id: 1, nome: "Ana Souza", cpf: "52998224725", telefone: "85987654321", email: "admin@biblioteca.com", perfil: "ADMINISTRADOR", ativo: true, senha: SENHA_DEMO },
  { id: 2, nome: "Bruno Lima", cpf: "11144477735", telefone: "85912345678", email: "leitor@biblioteca.com", perfil: "ALUNO", ativo: true, senha: SENHA_DEMO },
  { id: 3, nome: "Carla Mendes", cpf: "39053344705", telefone: "8533334444", email: "carla@biblioteca.com", perfil: "PROFESSOR", ativo: false, senha: SENHA_DEMO },
  { id: 4, nome: "Diego Rocha", cpf: "71428793860", telefone: "85999887766", email: "diego@biblioteca.com", perfil: "ALUNO", ativo: true, senha: SENHA_DEMO },
  { id: 5, nome: "Elisa Martins", cpf: "86288366757", telefone: "85988776655", email: "elisa@biblioteca.com", perfil: "PROFESSOR", ativo: true, senha: SENHA_DEMO },
];

const L = (titulo, autor, area_conhecimento, editora, ano_publicacao, licenca) => ({ titulo, autor, area_conhecimento, editora, ano_publicacao, licenca });
const livros = [
  L("Dom Casmurro", "Machado de Assis", "Literatura", "Garnier", 1899, "DOMINIO_PUBLICO"),
  L("Memórias Póstumas de Brás Cubas", "Machado de Assis", "Literatura", "Tipografia Nacional", 1881, "DOMINIO_PUBLICO"),
  L("Quincas Borba", "Machado de Assis", "Literatura", "Garnier", 1891, "DOMINIO_PUBLICO"),
  L("O Cortiço", "Aluísio Azevedo", "Literatura", "Garnier", 1890, "DOMINIO_PUBLICO"),
  L("Iracema", "José de Alencar", "Literatura", "Tipografia Viana", 1865, "DOMINIO_PUBLICO"),
  L("Triste Fim de Policarpo Quaresma", "Lima Barreto", "Literatura", "Revista dos Tribunais", 1915, "DOMINIO_PUBLICO"),
  L("Os Sertões", "Euclides da Cunha", "História", "Laemmert", 1902, "DOMINIO_PUBLICO"),
  L("Introdução à Programação com Python", "Rafael Torres", "Computação", "Editora Aberta", 2021, "CREATIVE_COMMONS"),
  L("Estruturas de Dados", "Marina Costa", "Computação", "Editora Aberta", 2019, "CREATIVE_COMMONS"),
  L("Banco de Dados Relacional", "Paulo Henrique Dias", "Computação", "UFC Edições", 2020, "AUTORIZADO"),
  L("Cálculo I", "Fernanda Alves", "Matemática", "UFC Edições", 2018, "AUTORIZADO"),
  L("Álgebra Linear", "Ricardo Nogueira", "Matemática", "Editora Aberta", 2017, "CREATIVE_COMMONS"),
  L("Física Básica", "Sérgio Prado", "Física", "Editora Aberta", 2016, "CREATIVE_COMMONS"),
  L("História do Brasil Colonial", "Helena Ribeiro", "História", "UFC Edições", 2015, "AUTORIZADO"),
].map((livro, i) => ({ id: i + 1, ...livro }));

// Acessos já registrados, para o painel não começar vazio
const acessos = { VISUALIZACAO: {}, DOWNLOAD: {} };
[[1, 342], [4, 210], [2, 198], [8, 176], [5, 120], [9, 95], [3, 80], [11, 61], [6, 44], [13, 31], [7, 12], [14, 4]]
  .forEach(([id, n]) => (acessos.VISUALIZACAO[id] = n));
[[8, 132], [2, 88], [1, 71], [9, 54], [4, 40], [11, 26], [6, 22], [5, 9], [12, 3], [10, 1]]
  .forEach(([id, n]) => (acessos.DOWNLOAD[id] = n));

const favoritos = [{ id: 1, usuario_id: 2, livro_id: 1 }, { id: 2, usuario_id: 2, livro_id: 8 }];
const tokensSenha = new Map(); // token -> { usuario_id, expira }
let proximoFavorito = 3;

// ---------- PDF simples (para download e relatório) ----------

function gerarPdf(linhas) {
  const esc = (t) => String(t).replace(/[\\()]/g, (c) => "\\" + c);
  const texto = linhas
    .map(([tamanho, t], i) => `BT /F1 ${tamanho} Tf 60 ${770 - i * 28} Td (${esc(t)}) Tj ET`)
    .join("\n");
  const objetos = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    `<< /Length ${Buffer.byteLength(texto, "latin1")} >>\nstream\n${texto}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const posicoes = objetos.map((obj, i) => {
    const pos = Buffer.byteLength(pdf, "latin1");
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
    return pos;
  });
  const xref = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`;
  pdf += posicoes.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}

// ---------- Utilidades ----------

const cpfValido = (n) => {
  if (!/^\d{11}$/.test(n) || new Set(n).size === 1) return false;
  for (const l of [9, 10]) {
    let s = 0;
    for (let i = 0; i < l; i++) s += +n[i] * (l + 1 - i);
    if (((s * 10) % 11) % 10 !== +n[l]) return false;
  }
  return true;
};
const publico = ({ senha, ...usuario }) => usuario;
const LICENCAS = ["DOMINIO_PUBLICO", "CREATIVE_COMMONS", "AUTORIZADO"];
const PERFIS = ["ALUNO", "PROFESSOR", "ADMINISTRADOR"];
const contem = (valor, busca) => !busca || String(valor).toLowerCase().includes(busca.toLowerCase());

// Lê os campos de texto de um multipart/form-data (o PDF em si é descartado)
function lerFormulario(buf, contentType) {
  const limite = /boundary=(.+)$/.exec(contentType || "")?.[1];
  const campos = {};
  if (!limite) return campos;
  for (const parte of buf.toString("latin1").split(`--${limite}`)) {
    const nome = /name="([^"]+)"/.exec(parte)?.[1];
    if (!nome) continue;
    const inicio = parte.indexOf("\r\n\r\n");
    const valor = parte.slice(inicio + 4).replace(/\r\n$/, "");
    campos[nome] = /filename="/.test(parte)
      ? { arquivo: true, tamanho: Buffer.byteLength(valor, "latin1"), tipo: /Content-Type: (.+)/.exec(parte)?.[1].trim() }
      : Buffer.from(valor, "latin1").toString("utf8");
  }
  return campos;
}

// ---------- Servidor ----------

export function iniciarApiSimulada({ porta = 8001, origemFront = "http://localhost:5173" } = {}) {
  const server = http.createServer((req, res) => {
    const pedacos = [];
    let tamanho = 0;
    req.on("data", (c) => { tamanho += c.length; if (tamanho <= 60 * 1024 * 1024) pedacos.push(c); });
    req.on("end", () => {
      try {
        rotear(req, res, Buffer.concat(pedacos), tamanho, origemFront);
      } catch (error) {
        console.error(error);
        enviar(res, 500, { detail: "Erro interno da API simulada" });
      }
    });
  });
  return new Promise((resolve) => server.listen(porta, () => resolve(server)));
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "*",
  "Access-Control-Expose-Headers": "Content-Disposition",
};
function enviar(res, status, corpo) {
  res.writeHead(status, { "Content-Type": "application/json", ...CORS });
  res.end(corpo === undefined ? "" : JSON.stringify(corpo));
}
function enviarPdf(res, buffer, nome) {
  res.writeHead(200, { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${encodeURIComponent(nome)}"`, ...CORS });
  res.end(buffer);
}

function rotear(req, res, buf, tamanho, origemFront) {
  const url = new URL(req.url, "http://localhost");
  const p = url.pathname.replace(/\/$/, "") || "/";
  const M = req.method;
  let corpo = {};
  if ((req.headers["content-type"] || "").includes("application/json")) {
    try { corpo = JSON.parse(buf.toString("utf8") || "{}"); } catch { return enviar(res, 422, { detail: "JSON inválido" }); }
  }
  if (M === "OPTIONS") return enviar(res, 204);
  if (p === "/health") return enviar(res, 200, { status: "ok" });

  // ----- Rotas públicas -----
  if (M === "POST" && p === "/auth/login") {
    const u = usuarios.find((x) => x.email === String(corpo.email || "").trim().toLowerCase());
    if (!u || u.senha !== corpo.senha) return enviar(res, 401, { detail: "Email ou senha inválidos" });
    return enviar(res, 200, { access_token: `demo-${u.id}`, token_type: "bearer" });
  }
  if (M === "POST" && p === "/auth/registrar") {
    if (!cpfValido(corpo.cpf || "")) return enviar(res, 400, { detail: "CPF inválido" });
    if (usuarios.some((u) => u.cpf === corpo.cpf)) return enviar(res, 400, { detail: "CPF já cadastrado" });
    if (usuarios.some((u) => u.email === String(corpo.email).toLowerCase())) return enviar(res, 400, { detail: "Email já cadastrado" });
    const u = { id: Math.max(...usuarios.map((x) => x.id)) + 1, nome: corpo.nome, cpf: corpo.cpf, telefone: corpo.telefone, email: String(corpo.email).toLowerCase(), perfil: "ALUNO", ativo: true, senha: corpo.senha };
    usuarios.push(u);
    return enviar(res, 200, publico(u));
  }
  if (M === "POST" && p === "/auth/esqueci-senha") {
    const u = usuarios.find((x) => x.email === String(corpo.email || "").trim().toLowerCase());
    if (u) {
      const token = randomBytes(12).toString("hex");
      tokensSenha.set(token, { usuario_id: u.id, expira: Date.now() + 30 * 60 * 1000 });
      console.log(`\n  E-mail simulado para ${u.email}:\n  ${origemFront}/redefinir-senha?token=${token}\n`);
    }
    return enviar(res, 200, { mensagem: "Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha." });
  }
  if (M === "POST" && p === "/auth/redefinir-senha") {
    const registro = tokensSenha.get(corpo.token);
    if (!registro || registro.expira < Date.now()) return enviar(res, 400, { detail: "Token inválido ou expirado" });
    if (!corpo.nova_senha) return enviar(res, 422, { detail: [{ loc: ["body", "nova_senha"], msg: "Field required", type: "missing" }] });
    usuarios.find((u) => u.id === registro.usuario_id).senha = corpo.nova_senha;
    tokensSenha.delete(corpo.token);
    return enviar(res, 200, { mensagem: "Senha redefinida" });
  }

  // ----- Rotas autenticadas -----
  const id = Number(/^Bearer demo-(\d+)$/.exec(req.headers.authorization || "")?.[1]);
  const eu = usuarios.find((u) => u.id === id);
  if (!eu) return enviar(res, 401, { detail: "Não autorizado" });
  if (!eu.ativo) return enviar(res, 403, { detail: "Usuário inativo" });
  const admin = eu.perfil === "ADMINISTRADOR";
  const negar = () => enviar(res, 403, { detail: "Acesso negado" });
  let m;

  // Usuários
  if (p === "/usuarios/eu" && M === "GET") return enviar(res, 200, publico(eu));
  if (p === "/usuarios/eu" && M === "PUT") {
    if (corpo.email && corpo.email !== eu.email && usuarios.some((u) => u.email === corpo.email)) return enviar(res, 400, { detail: "Email já cadastrado" });
    for (const campo of ["nome", "telefone", "email"]) if (corpo[campo] !== undefined) eu[campo] = corpo[campo];
    return enviar(res, 200, publico(eu));
  }
  if (p === "/usuarios/eu/desativar" && M === "POST") {
    if (corpo.senha !== eu.senha) return enviar(res, 401, { detail: "Senha inválida" });
    eu.ativo = false;
    return enviar(res, 200, publico(eu));
  }
  if (p === "/usuarios" && M === "GET") return admin ? enviar(res, 200, usuarios.map(publico)) : negar();
  if (p === "/usuarios/pesquisar" && M === "GET") {
    if (!admin) return negar();
    const t = url.searchParams.get("texto") || "";
    return enviar(res, 200, usuarios.filter((u) => contem(u.nome, t) || contem(u.email, t)).map(publico));
  }
  if ((m = /^\/usuarios\/(\d+)$/.exec(p))) {
    if (!admin) return negar();
    const alvo = usuarios.find((u) => u.id === +m[1]);
    if (!alvo) return enviar(res, 404, { detail: "Usuário não encontrado" });
    if (M === "PUT") {
      if (alvo.id === eu.id) return enviar(res, 400, { detail: "Você não pode alterar o próprio perfil ou situação" });
      if (corpo.perfil !== undefined && !PERFIS.includes(corpo.perfil)) return enviar(res, 422, { detail: [{ loc: ["body", "perfil"], msg: "Input should be 'ALUNO', 'PROFESSOR' or 'ADMINISTRADOR'", type: "enum" }] });
      if (corpo.perfil !== undefined) alvo.perfil = corpo.perfil;
      if (corpo.ativo !== undefined) alvo.ativo = Boolean(corpo.ativo);
      return enviar(res, 200, publico(alvo));
    }
    if (M === "DELETE") {
      usuarios.splice(usuarios.indexOf(alvo), 1);
      return enviar(res, 204);
    }
  }

  // Livros
  if (p === "/livros" && M === "GET") {
    const q = (n) => url.searchParams.get(n) || "";
    return enviar(res, 200, livros.filter((l) => contem(l.titulo, q("titulo")) && contem(l.autor, q("autor")) && contem(l.area_conhecimento, q("area_conhecimento"))));
  }
  if (p === "/livros" && M === "POST") {
    if (!admin) return negar();
    if (tamanho > 50 * 1024 * 1024) return enviar(res, 400, { detail: "O arquivo deve ter no máximo 50 MB" });
    const f = lerFormulario(buf, req.headers["content-type"]);
    if (!f.arquivo?.arquivo || f.arquivo.tipo !== "application/pdf") return enviar(res, 400, { detail: "O arquivo deve ser um PDF" });
    if (!LICENCAS.includes(f.licenca)) return enviar(res, 400, { detail: "Informe uma licença válida" });
    if (livros.some((l) => l.titulo.toLowerCase() === String(f.titulo).toLowerCase() && l.autor.toLowerCase() === String(f.autor).toLowerCase())) {
      return enviar(res, 400, { detail: "Livro já cadastrado com este título e autor" });
    }
    const livro = { id: Math.max(0, ...livros.map((l) => l.id)) + 1, titulo: f.titulo, autor: f.autor, area_conhecimento: f.area_conhecimento, editora: f.editora, ano_publicacao: Number(f.ano_publicacao), licenca: f.licenca };
    livros.push(livro);
    return enviar(res, 200, livro);
  }
  if ((m = /^\/livros\/(\d+)(\/download)?$/.exec(p))) {
    const livro = livros.find((l) => l.id === +m[1]);
    if (!livro) return enviar(res, 404, { detail: "Livro não encontrado" });
    if (m[2] && M === "GET") {
      acessos.DOWNLOAD[livro.id] = (acessos.DOWNLOAD[livro.id] || 0) + 1;
      return enviarPdf(res, gerarPdf([[22, livro.titulo], [14, livro.autor], [12, `${livro.editora}, ${livro.ano_publicacao}`], [11, "Arquivo de demonstração da Biblioteca Virtual."]]), `${livro.titulo}.pdf`);
    }
    if (M === "GET") {
      acessos.VISUALIZACAO[livro.id] = (acessos.VISUALIZACAO[livro.id] || 0) + 1;
      return enviar(res, 200, livro);
    }
    if (!admin) return negar();
    if (M === "PUT") {
      if (corpo.licenca !== undefined && !LICENCAS.includes(corpo.licenca)) return enviar(res, 400, { detail: "Informe uma licença válida" });
      for (const campo of ["titulo", "autor", "area_conhecimento", "editora", "ano_publicacao", "licenca"]) if (corpo[campo] != null) livro[campo] = corpo[campo];
      return enviar(res, 200, livro);
    }
    if (M === "DELETE") {
      livros.splice(livros.indexOf(livro), 1);
      for (let i = favoritos.length - 1; i >= 0; i--) if (favoritos[i].livro_id === livro.id) favoritos.splice(i, 1);
      delete acessos.VISUALIZACAO[livro.id];
      delete acessos.DOWNLOAD[livro.id];
      return enviar(res, 204);
    }
  }

  // Favoritos
  if (p === "/favoritos" && M === "GET") {
    return enviar(res, 200, favoritos.filter((f) => f.usuario_id === eu.id).map((f) => ({ id: f.id, livro: livros.find((l) => l.id === f.livro_id) })).filter((f) => f.livro));
  }
  if ((m = /^\/favoritos\/(\d+)$/.exec(p))) {
    const livroId = +m[1];
    const existente = favoritos.find((f) => f.usuario_id === eu.id && f.livro_id === livroId);
    if (M === "POST") {
      const livro = livros.find((l) => l.id === livroId);
      if (!livro) return enviar(res, 404, { detail: "Livro não encontrado" });
      if (existente) return enviar(res, 400, { detail: "Livro já está nos favoritos" });
      const novo = { id: proximoFavorito++, usuario_id: eu.id, livro_id: livroId };
      favoritos.push(novo);
      return enviar(res, 200, { id: novo.id, livro });
    }
    if (M === "DELETE") {
      if (!existente) return enviar(res, 404, { detail: "Livro não está nos favoritos" });
      favoritos.splice(favoritos.indexOf(existente), 1);
      return enviar(res, 204);
    }
  }

  // Relatórios
  if (p === "/relatorios/acervo" && M === "GET") {
    if (!admin) return negar();
    const porArea = {};
    livros.forEach((l) => (porArea[l.area_conhecimento] = (porArea[l.area_conhecimento] || 0) + 1));
    return enviarPdf(res, gerarPdf([
      [22, "Relatório do Acervo"],
      [11, `Data: ${new Date().toLocaleString("pt-BR")}`],
      [12, `Total de livros: ${livros.length}`],
      ...Object.entries(porArea).sort().map(([area, n]) => [12, `${area}: ${n} ${n === 1 ? "livro" : "livros"}`]),
    ]), "relatorio_acervo.pdf");
  }
  if (p === "/relatorios/ranking" && M === "GET") {
    if (!admin) return negar();
    const limite = Math.max(1, Number(url.searchParams.get("limite")) || 10);
    const top = (tipo) => Object.entries(acessos[tipo])
      .map(([livroId, total]) => ({ livro: livros.find((l) => l.id === +livroId), total }))
      .filter(({ livro, total }) => livro && total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, limite)
      .map(({ livro, total }) => ({ id: livro.id, titulo: livro.titulo, autor: livro.autor, area_conhecimento: livro.area_conhecimento, total }));
    return enviar(res, 200, { mais_visualizados: top("VISUALIZACAO"), mais_baixados: top("DOWNLOAD") });
  }

  enviar(res, 404, { detail: "Not Found" });
}
