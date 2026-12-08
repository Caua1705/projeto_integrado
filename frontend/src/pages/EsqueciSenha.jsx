import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, KeyRound, LoaderCircle } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import { solicitarRecuperacao } from "../services/auth";
import { mensagemDeErro } from "../utils/erros";
import "../style/login.css";

// Recuperação de senha, passo 1 (RF011): o usuário informa o e-mail e recebe
// um link com o token para criar uma senha nova.
export default function EsqueciSenha() {
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");
  const controller = useRef(null);
  useEffect(() => () => controller.current?.abort(), []);

  const enviar = async (event) => {
    event.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setErro("");
    const pedido = new AbortController();
    controller.current = pedido;
    try {
      await solicitarRecuperacao(email, pedido.signal);
      if (!pedido.signal.aborted) setEnviado(true);
    } catch (error) {
      if (!pedido.signal.aborted) setErro(mensagemDeErro(error, "Não foi possível enviar o link. Tente novamente."));
    } finally {
      if (!pedido.signal.aborted) setEnviando(false);
    }
  };

  return (
    <AuthLayout>
      <div className="login-intro animate-login">
        <span className="login-eyebrow">
          <span className="login-eyebrow-line" />
          RECUPERAR ACESSO
        </span>
        <h1 className="login-title">
          Esqueceu a senha? <em>Acontece.</em>
        </h1>
        <p className="login-description">
          Informe o e-mail da sua conta e enviaremos um link para você criar uma senha nova.
        </p>
      </div>

      <section className="login-card animate-login" aria-labelledby="esqueci-titulo">
        <div className="login-card-heading">
          <div className="login-card-icon">
            <KeyRound size={23} strokeWidth={1.6} />
          </div>
          <h2 id="esqueci-titulo">Recuperar senha</h2>
          <p>O link vale por 30 minutos.</p>
        </div>

        {enviado ? (
          <>
            <p className="login-notice" role="status">
              Se houver uma conta com o e-mail <strong>{email.trim()}</strong>, enviamos um link para
              criar uma senha nova. Confira sua caixa de entrada e o spam.
            </p>
            <button type="button" className="login-submit" onClick={() => setEnviado(false)}>
              Enviar para outro e-mail
            </button>
          </>
        ) : (
          <form onSubmit={enviar} className="login-form" aria-busy={enviando}>
            <div className="login-field">
              <label htmlFor="esqueci-email">E-mail</label>
              <input
                id="esqueci-email"
                type="email"
                placeholder="seuemail@exemplo.com"
                autoComplete="email"
                required
                disabled={enviando}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErro("");
                }}
              />
            </div>
            <button type="submit" className="login-submit" disabled={enviando}>
              {enviando ? <><LoaderCircle size={19} className="auth-spinner" aria-hidden="true" />Enviando…</> : <>Enviar link<ArrowRight size={19} aria-hidden="true" /></>}
            </button>
            <p className="login-submit-message" role="alert" aria-live="polite">{erro}</p>
          </form>
        )}

        <div className="login-divider">
          <span />
          <span>OU</span>
          <span />
        </div>
        <p className="login-register">
          Lembrou a senha? <Link to="/login">Voltar ao login</Link>
        </p>
      </section>
    </AuthLayout>
  );
}
