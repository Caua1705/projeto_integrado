// Modo demonstração: sobe a API simulada e o front apontando para ela.
// Uso: npm run demo   (dentro da pasta frontend)
import { createServer } from "vite";
import { iniciarApiSimulada, SENHA_DEMO } from "./api-simulada.mjs";

const PORTA_API = 8001;
const PORTA_FRONT = 5173;

process.env.VITE_API_URL = `http://localhost:${PORTA_API}`;
process.env.VITE_RECURSOS = "painel,recuperacao,usuarios"; // a API simulada tem todas as rotas
await iniciarApiSimulada({ porta: PORTA_API, origemFront: `http://localhost:${PORTA_FRONT}` });

const vite = await createServer({ server: { port: PORTA_FRONT, strictPort: true, open: process.env.DEMO_SEM_NAVEGADOR ? false : "/login" } });
await vite.listen();

console.log(`
  Biblioteca Virtual em modo demonstração (sem backend)
  Abra: http://localhost:${PORTA_FRONT}/login

  Administrador: admin@biblioteca.com / ${SENHA_DEMO}
  Leitor:        leitor@biblioteca.com / ${SENHA_DEMO}

  Os dados ficam só na memória: ao parar (Ctrl+C) e rodar de novo, tudo volta ao início.
  Em "Esqueci minha senha", o link de redefinição aparece aqui no terminal.
`);
