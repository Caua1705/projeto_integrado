import { useState } from "react";
import AppLayout from "../components/AppLayout";
import Campo from "../components/Campo";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { atualizarMeusDados, desativarMinhaConta, rotuloPerfil, trocarMinhaSenha } from "../services/usuarios";
import { maskCpf, maskPhone, validCpf } from "../utils/registration";
import { mensagemDeErro } from "../utils/erros";

const semSenhas = { atual: "", nova: "", confirmacao: "" };

// Edição dos próprios dados (RF001) e desativação da conta (RF007).
export default function MinhaConta() {
  const { user, updateUser, logout } = useAuth();
  const [dados, setDados] = useState({
    nome: user.nome,
    cpf: maskCpf(user.cpf),
    telefone: maskPhone(user.telefone),
    email: user.email,
  });
  const [avisoDados, setAvisoDados] = useState({ texto: "", ok: false });
  const [senhas, setSenhas] = useState(semSenhas);
  const [avisoSenha, setAvisoSenha] = useState({ texto: "", ok: false });
  const [desativando, setDesativando] = useState(false);
  const [senhaDesativar, setSenhaDesativar] = useState("");
  const [erroDesativar, setErroDesativar] = useState("");
  const [enviando, setEnviando] = useState("");

  const mudar = (campo, mascara) => (event) => {
    const valor = mascara ? mascara(event.target.value) : event.target.value;
    setDados((atual) => ({ ...atual, [campo]: valor }));
    setAvisoDados({ texto: "", ok: false });
  };

  const salvarDados = async (event) => {
    event.preventDefault();
    if (dados.cpf.replace(/\D/g, "") !== user.cpf && !validCpf(dados.cpf)) {
      setAvisoDados({ texto: "Informe um CPF válido.", ok: false });
      return;
    }
    setEnviando("dados");
    try {
      updateUser(await atualizarMeusDados(dados, user));
      setAvisoDados({ texto: "Dados atualizados.", ok: true });
    } catch (error) {
      setAvisoDados({ texto: mensagemDeErro(error, "Não foi possível salvar seus dados."), ok: false });
    } finally {
      setEnviando("");
    }
  };

  const salvarSenha = async (event) => {
    event.preventDefault();
    if (senhas.nova !== senhas.confirmacao) {
      setAvisoSenha({ texto: "A confirmação precisa ser igual à nova senha.", ok: false });
      return;
    }
    setEnviando("senha");
    try {
      await trocarMinhaSenha(senhas.atual, senhas.nova);
      setSenhas(semSenhas);
      setAvisoSenha({ texto: "Senha alterada.", ok: true });
    } catch (error) {
      setAvisoSenha({ texto: mensagemDeErro(error, "Não foi possível alterar a senha."), ok: false });
    } finally {
      setEnviando("");
    }
  };

  const desativar = async (event) => {
    event.preventDefault();
    setEnviando("desativar");
    setErroDesativar("");
    try {
      await desativarMinhaConta(senhaDesativar);
      logout();
    } catch (error) {
      setErroDesativar(mensagemDeErro(error, "Não foi possível desativar a conta."));
      setEnviando("");
    }
  };

  const mudarSenha = (campo) => (event) => {
    setSenhas((atual) => ({ ...atual, [campo]: event.target.value }));
    setAvisoSenha({ texto: "", ok: false });
  };

  return (
    <AppLayout>
      <div className="app-narrow">
        <div className="app-page-header">
          <div>
            <span className="app-eyebrow">{rotuloPerfil(user.perfil)}</span>
            <h1 className="app-title">Minha <em>conta.</em></h1>
          </div>
        </div>

        <form className="app-card" onSubmit={salvarDados}>
          <h2>Dados pessoais</h2>
          <p>Mantenha seu cadastro atualizado.</p>
          <div className="app-form-grid">
            <Campo rotulo="Nome completo" largo required value={dados.nome} onChange={mudar("nome")} autoComplete="name" />
            <Campo rotulo="CPF" inputMode="numeric" maxLength={14} placeholder="000.000.000-00" value={dados.cpf} onChange={mudar("cpf", maskCpf)} />
            <Campo rotulo="Telefone" type="tel" maxLength={15} placeholder="(00) 00000-0000" value={dados.telefone} onChange={mudar("telefone", maskPhone)} />
            <Campo rotulo="E-mail" largo required type="email" value={dados.email} onChange={mudar("email")} autoComplete="email" />
          </div>
          <p className={`app-message${avisoDados.ok ? " is-success" : ""}`} role="status">{avisoDados.texto}</p>
          <div className="app-form-actions">
            <button className="app-button" type="submit" disabled={enviando === "dados"}>
              {enviando === "dados" ? "Salvando…" : "Salvar alterações"}
            </button>
          </div>
        </form>

        <form className="app-card" onSubmit={salvarSenha}>
          <h2>Senha</h2>
          <p>Para trocar a senha, confirme a senha atual.</p>
          <div className="app-form-grid">
            <Campo rotulo="Senha atual" largo required type="password" autoComplete="current-password" value={senhas.atual} onChange={mudarSenha("atual")} />
            <Campo rotulo="Nova senha" required type="password" autoComplete="new-password" value={senhas.nova} onChange={mudarSenha("nova")} />
            <Campo rotulo="Confirmar nova senha" required type="password" autoComplete="new-password" value={senhas.confirmacao} onChange={mudarSenha("confirmacao")} />
          </div>
          <p className={`app-message${avisoSenha.ok ? " is-success" : ""}`} role="status">{avisoSenha.texto}</p>
          <div className="app-form-actions">
            <button className="app-button" type="submit" disabled={enviando === "senha"}>
              {enviando === "senha" ? "Alterando…" : "Alterar senha"}
            </button>
          </div>
        </form>

        <section className="app-card app-card-danger">
          <h2>Desativar conta</h2>
          <p>
            Ao desativar a conta você não conseguirá mais entrar na biblioteca. Somente um
            administrador pode reativá-la depois.
          </p>
          <button type="button" className="app-button app-button-danger" onClick={() => setDesativando(true)}>
            Desativar minha conta
          </button>
        </section>
      </div>

      {desativando && (
        <Modal titulo="Desativar conta" estreito onClose={() => setDesativando(false)}>
          <form onSubmit={desativar}>
            <p style={{ marginBottom: 18 }}>Confirme sua senha para desativar a conta.</p>
            <Campo rotulo="Senha" required type="password" autoComplete="current-password" value={senhaDesativar} onChange={(event) => setSenhaDesativar(event.target.value)} />
            <p className="app-message" role="alert">{erroDesativar}</p>
            <div className="app-form-actions">
              <button type="button" className="app-button app-button-ghost" onClick={() => setDesativando(false)}>Cancelar</button>
              <button type="submit" className="app-button app-button-danger" disabled={enviando === "desativar"}>
                {enviando === "desativar" ? "Desativando…" : "Desativar conta"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </AppLayout>
  );
}
