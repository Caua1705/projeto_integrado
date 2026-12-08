import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, KeyRound, LoaderCircle } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import { redefinirSenha } from "../services/auth";
import { mensagemDeErro } from "../utils/erros";
import "../style/login.css";

// Recuperação de senha, passo 2 (RF011): o link do e-mail traz o token
// (/redefinir-senha?token=...) e o usuário escolhe a senha nova.
export default function RedefinirSenha() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const navigate = useNavigate();
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [visivel, setVisivel] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [tokenInvalido, setTokenInvalido] = useState(!token);
  const controller = useRef(null);
  useEffect(() => () => controller.current?.abort(), []);

  const enviar = async (event) => {
    event.preventDefault();
    if (enviando) return;
    if (!senha.trim()) return setErro("Crie uma senha.");
    if (senha !== confirmacao) return setErro("As senhas precisam ser iguais.");
    setEnviando(true);
    setErro("");
    const pedido = new AbortController();
    controller.current = pedido;
    try {
      await redefinirSenha({ token, senha }, pedido.signal);
      if (!pedido.signal.aborted) navigate("/login", { replace: true, state: { senhaRedefinida: true } });
    } catch (error) {
      if (pedido.signal.aborted) return;
      const detail = String(error?.response?.data?.detail || "").toLowerCase();
      if (error?.response?.status === 400 && detail.includes("token")) setTokenInvalido(true);
      else setErro(mensagemDeErro(error, "Não foi possível redefinir a senha."));
      setEnviando(false);
    }
  };

  const campoSenha = (id, rotulo, valor, mudar, autoComplete) => (
    <div className="login-field">
      <label htmlFor={id}>{rotulo}</label>
      <div className="login-password-wrapper">
        <input
          id={id}
          type={visivel ? "text" : "password"}
          autoComplete={autoComplete}
          required
          disabled={enviando}
          value={valor}
          onChange={(event) => {
            mudar(event.target.value);
            setErro("");
          }}
        />
        <button
          type="button"
          className="login-password-toggle"
          aria-label={visivel ? "Ocultar senhas" : "Mostrar senhas"}
          aria-pressed={visivel}
          onClick={() => setVisivel((atual) => !atual)}
        >
          {visivel ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  );

  return (
    <AuthLayout>
      <div className="login-intro animate-login">
        <span className="login-eyebrow">
          <span className="login-eyebrow-line" />
          RECUPERAR ACESSO
        </span>
        <h1 className="login-title">
          Crie uma senha <em>nova.</em>
        </h1>
        <p className="login-description">Depois disso, é só entrar com o seu e-mail e a senha nova.</p>
      </div>

      <section className="login-card animate-login" aria-labelledby="redefinir-titulo">
        <div className="login-card-heading">
          <div className="login-card-icon">
            <KeyRound size={23} strokeWidth={1.6} />
          </div>
          <h2 id="redefinir-titulo">Redefinir senha</h2>
        </div>

        {tokenInvalido ? (
          <>
            <p className="login-notice" role="alert">
              Este link é inválido ou já expirou. Peça um link novo para redefinir sua senha.
            </p>
            <Link to="/esqueci-senha" className="login-submit">
              Pedir um link novo<ArrowRight size={19} aria-hidden="true" />
            </Link>
          </>
        ) : (
          <form onSubmit={enviar} className="login-form" aria-busy={enviando}>
            {campoSenha("redefinir-senha", "Senha nova", senha, setSenha, "new-password")}
            {campoSenha("redefinir-confirmacao", "Confirme a senha nova", confirmacao, setConfirmacao, "new-password")}
            <button type="submit" className="login-submit" disabled={enviando}>
              {enviando ? <><LoaderCircle size={19} className="auth-spinner" aria-hidden="true" />Salvando…</> : <>Salvar senha nova<ArrowRight size={19} aria-hidden="true" /></>}
            </button>
            <p className="login-submit-message" role="alert" aria-live="polite">{erro}</p>
          </form>
        )}

        <p className="login-register login-voltar">
          <Link to="/login">Voltar ao login</Link>
        </p>
      </section>
    </AuthLayout>
  );
}
