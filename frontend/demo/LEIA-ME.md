# Modo demonstração (sem backend)

Liga o front com uma API simulada que segue as mesmas rotas da API real.
Serve para apresentar as telas sem precisar do backend nem do banco.

```
cd frontend
npm run demo
```

O navegador abre em http://localhost:5173/login. Para parar, use Ctrl+C no terminal.

| Perfil        | E-mail                | Senha    |
|---------------|-----------------------|----------|
| Administrador | admin@biblioteca.com  | demo1234 |
| Leitor        | leitor@biblioteca.com | demo1234 |

- Os dados ficam só na memória. Ao rodar de novo, tudo volta ao início.
- Em "Esqueci minha senha", o link do e-mail aparece no terminal. É só copiar e abrir.
- A porta 5173 precisa estar livre: feche o `npm run dev` antes.
- O uso normal continua sendo `npm run dev`, com o backend real.
