import { useState } from "react";
import AppLayout from "../components/AppLayout";
import Campo from "../components/Campo";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { atualizarMeusDados, desativarMinhaConta, rotuloPerfil } from "../services/usuarios";
import { maskCpf, maskPhone } from "../utils/registration";
import { mensagemDeErro } from "../utils/erros";

// Edição dos próprios dados (RF001) e desativação da conta (RF007).
export default function MinhaConta() {
  const { user, updateUser, logout } = useAuth();
  const [dados, setDados] = useState({
    nome: user.nome,
    telefone: maskPhone(user.telefone),
    email: user.email,
  });
  const [aviso, setAviso] = useState({ texto: "", ok: false });
  const [desativando, setDesativando] = useState(false);
  const [senha, setSenha] = useState("");
  const [erroDesativar, setErroDesativar] = useState("");
  const [enviando, setEnviando] = useState("");

  const mudar = (campo, mascara) => (event) => {
    const valor = mascara ? mascara(event.target.value) : event.target.value;
    setDados((atual) => ({ ...atual, [campo]: valor }));
    setAviso({ texto: "", ok: false });
  };

  const salvar = async (event) => {
    event.preventDefault();
    const telefone = dados.telefone.replace(/\D/g, "");
    if (telefone !== user.telefone && ![10, 11].includes(telefone.length)) {
      setAviso({ texto: "Informe o telefone com DDD (10 ou 11 dígitos).", ok: false });
      return;
    }
    setEnviando("dados");
    try {
      updateUser(await atualizarMeusDados(dados, user));
      setAviso({ texto: "Dados atualizados.", ok: true });
    } catch (error) {
      setAviso({ texto: mensagemDeErro(error, "Não foi possível salvar seus dados."), ok: false });
    } finally {
      setEnviando("");
    }
  };

  const fecharDesativacao = () => {
    setDesativando(false);
    setSenha("");
    setErroDesativar("");
  };

  const desativar = async (event) => {
    event.preventDefault();
    setEnviando("desativar");
    setErroDesativar("");
    try {
      await desativarMinhaConta(senha);
      logout();
    } catch (error) {
      setErroDesativar(mensagemDeErro(error, "Não foi possível desativar a conta."));
      setEnviando("");
    }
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

        <form className="app-card" onSubmit={salvar}>
          <h2>Dados pessoais</h2>
          <p>Mantenha seu cadastro atualizado.</p>
          <div className="app-form-grid">
            <Campo rotulo="Nome completo" largo required value={dados.nome} onChange={mudar("nome")} autoComplete="name" />
            <Campo rotulo="CPF" value={maskCpf(user.cpf)} disabled dica="O CPF não pode ser alterado." />
            <Campo rotulo="Telefone" type="tel" maxLength={15} placeholder="(00) 00000-0000" value={dados.telefone} onChange={mudar("telefone", maskPhone)} />
            <Campo rotulo="E-mail" largo required type="email" value={dados.email} onChange={mudar("email")} autoComplete="email" />
          </div>
          <p className={`app-message${aviso.ok ? " is-success" : ""}`} role="status">{aviso.texto}</p>
          <div className="app-form-actions">
            <button className="app-button" type="submit" disabled={enviando === "dados"}>
              {enviando === "dados" ? "Salvando…" : "Salvar alterações"}
            </button>
          </div>
        </form>

        <section className="app-card app-card-danger">
          <h2>Desativar conta</h2>
          <p>Ao desativar a conta você não conseguirá mais entrar na biblioteca.</p>
          <button type="button" className="app-button app-button-danger" onClick={() => setDesativando(true)}>
            Desativar minha conta
          </button>
        </section>
      </div>

      {desativando && (
        <Modal titulo="Desativar conta" estreito onClose={fecharDesativacao}>
          <form onSubmit={desativar}>
            <p style={{ marginBottom: 18 }}>Confirme sua senha para desativar a conta.</p>
            <Campo rotulo="Senha" required type="password" autoComplete="current-password" value={senha} onChange={(event) => setSenha(event.target.value)} />
            <p className="app-message" role="alert">{erroDesativar}</p>
            <div className="app-form-actions">
              <button type="button" className="app-button app-button-ghost" onClick={fecharDesativacao}>Cancelar</button>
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
