import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, UserCheck, UserX } from "lucide-react";
import AppLayout from "../components/AppLayout";
import Campo from "../components/Campo";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import {
  PERFIS,
  definirUsuarioAtivo,
  excluirUsuario,
  listarUsuarios,
  rotuloPerfil,
  salvarUsuario,
} from "../services/usuarios";
import { maskCpf, maskPhone, validCpf } from "../utils/registration";
import { mensagemDeErro } from "../utils/erros";

const usuarioVazio = { nome: "", cpf: "", telefone: "", email: "", senha: "", perfil: "ALUNO" };

// Gestão de usuários pelo administrador (RF001): cadastro, edição, pesquisa,
// desativação/reativação (RN005) e exclusão definitiva.
export default function AdminUsuarios() {
  const { user } = useAuth();
  const [filtros, setFiltros] = useState({ busca: "", perfil: "", ativo: "" });
  const [usuarios, setUsuarios] = useState(null);
  const [erro, setErro] = useState("");
  const [editando, setEditando] = useState(null);
  const [original, setOriginal] = useState(null);
  const [excluindo, setExcluindo] = useState(null);
  const [erroFormulario, setErroFormulario] = useState("");
  const [enviando, setEnviando] = useState(false);

  const carregar = useCallback(
    (signal) =>
      listarUsuarios(filtros, signal)
        .then((dados) => {
          setUsuarios(dados);
          setErro("");
        })
        .catch((error) => {
          if (!signal?.aborted) setErro(mensagemDeErro(error, "Não foi possível carregar os usuários."));
        }),
    [filtros],
  );

  useEffect(() => {
    const controller = new AbortController();
    const espera = setTimeout(() => carregar(controller.signal), 300);
    return () => {
      clearTimeout(espera);
      controller.abort();
    };
  }, [carregar]);

  const fechar = useCallback(() => {
    setEditando(null);
    setOriginal(null);
    setExcluindo(null);
    setErroFormulario("");
  }, []);

  const filtrar = (campo) => (event) =>
    setFiltros((atual) => ({ ...atual, [campo]: event.target.value }));

  const abrirEdicao = (usuario) => {
    setOriginal(usuario);
    setEditando({
      id: usuario.id,
      nome: usuario.nome,
      cpf: maskCpf(usuario.cpf),
      telefone: maskPhone(usuario.telefone),
      email: usuario.email,
      senha: "",
      perfil: usuario.perfil,
    });
  };

  const mudar = (campo, mascara) => (event) => {
    const valor = mascara ? mascara(event.target.value) : event.target.value;
    setEditando((atual) => ({ ...atual, [campo]: valor }));
    setErroFormulario("");
  };

  const salvar = async (event) => {
    event.preventDefault();
    const cpfMudou = editando.cpf.replace(/\D/g, "") !== (original?.cpf ?? null);
    if (cpfMudou && !validCpf(editando.cpf)) {
      setErroFormulario("Informe um CPF válido.");
      return;
    }
    setEnviando(true);
    try {
      await salvarUsuario(editando.id, editando, original);
      fechar();
      await carregar();
    } catch (error) {
      setErroFormulario(mensagemDeErro(error, "Não foi possível salvar o usuário."));
    } finally {
      setEnviando(false);
    }
  };

  const alternarAtivo = async (usuario) => {
    try {
      await definirUsuarioAtivo(usuario.id, !usuario.ativo);
      await carregar();
    } catch (error) {
      setErro(mensagemDeErro(error, "Não foi possível alterar a situação da conta."));
    }
  };

  const excluir = async () => {
    setEnviando(true);
    try {
      await excluirUsuario(excluindo.id);
      fechar();
      await carregar();
    } catch (error) {
      setErroFormulario(mensagemDeErro(error, "Não foi possível excluir o usuário."));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <AppLayout>
      <div className="app-page-header">
        <div>
          <span className="app-eyebrow">Administração</span>
          <h1 className="app-title">Gerenciar <em>usuários.</em></h1>
        </div>
        <button type="button" className="app-button" onClick={() => setEditando(usuarioVazio)}>
          <Plus size={18} aria-hidden="true" />
          Cadastrar usuário
        </button>
      </div>

      <div className="app-toolbar" role="search">
        <Campo rotulo="Pesquisar" type="search" placeholder="Nome, e-mail ou CPF (só números)" value={filtros.busca} onChange={filtrar("busca")} />
        <Campo rotulo="Perfil" value={filtros.perfil} onChange={filtrar("perfil")} opcoes={[{ valor: "", rotulo: "Todos" }, ...PERFIS]} />
        <Campo
          rotulo="Situação"
          value={filtros.ativo}
          onChange={filtrar("ativo")}
          opcoes={[
            { valor: "", rotulo: "Todas" },
            { valor: "true", rotulo: "Ativas" },
            { valor: "false", rotulo: "Desativadas" },
          ]}
        />
      </div>

      <p className="app-message" role="alert">{erro}</p>
      {usuarios === null && !erro && <p className="app-count">Carregando…</p>}
      {usuarios?.length === 0 && (
        <div className="app-empty"><strong>Nenhum usuário encontrado.</strong></div>
      )}

      {usuarios?.length > 0 && (
        <>
          <p className="app-count" role="status">
            {usuarios.length} {usuarios.length === 1 ? "usuário" : "usuários"}
          </p>
          <div className="app-table-wrap">
            <table className="app-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CPF</th>
                  <th>Telefone</th>
                  <th>Perfil</th>
                  <th>Situação</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usuario) => {
                  const eu = usuario.id === user.id;
                  return (
                    <tr key={usuario.id}>
                      <td>
                        <strong>{usuario.nome}{eu && " (você)"}</strong>
                        <small>{usuario.email}</small>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>{maskCpf(usuario.cpf) || "—"}</td>
                      <td style={{ whiteSpace: "nowrap" }}>{maskPhone(usuario.telefone) || "—"}</td>
                      <td>{rotuloPerfil(usuario.perfil)}</td>
                      <td>
                        <span className={`app-chip ${usuario.ativo ? "is-on" : "is-off"}`}>
                          {usuario.ativo ? "Ativa" : "Desativada"}
                        </span>
                      </td>
                      <td>
                        <div className="app-row-actions">
                          <button type="button" className="app-icon-button" aria-label={`Editar ${usuario.nome}`} title="Editar" onClick={() => abrirEdicao(usuario)}>
                            <Pencil size={16} aria-hidden="true" />
                          </button>
                          {!eu && (
                            <>
                              <button
                                type="button"
                                className="app-icon-button"
                                aria-label={`${usuario.ativo ? "Desativar" : "Reativar"} ${usuario.nome}`}
                                title={usuario.ativo ? "Desativar conta" : "Reativar conta"}
                                onClick={() => alternarAtivo(usuario)}
                              >
                                {usuario.ativo ? <UserX size={16} aria-hidden="true" /> : <UserCheck size={16} aria-hidden="true" />}
                              </button>
                              <button type="button" className="app-icon-button is-danger" aria-label={`Excluir ${usuario.nome}`} title="Excluir" onClick={() => setExcluindo(usuario)}>
                                <Trash2 size={16} aria-hidden="true" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {editando && (
        <Modal titulo={editando.id ? "Editar usuário" : "Cadastrar usuário"} onClose={fechar}>
          <form onSubmit={salvar}>
            <div className="app-form-grid">
              <Campo rotulo="Nome completo" largo required value={editando.nome} onChange={mudar("nome")} />
              <Campo rotulo="CPF" required={!editando.id} inputMode="numeric" maxLength={14} placeholder="000.000.000-00" value={editando.cpf} onChange={mudar("cpf", maskCpf)} />
              <Campo rotulo="Telefone" required={!editando.id} type="tel" maxLength={15} placeholder="(00) 00000-0000" value={editando.telefone} onChange={mudar("telefone", maskPhone)} />
              <Campo rotulo="E-mail" largo required type="email" value={editando.email} onChange={mudar("email")} />
              <Campo
                rotulo="Perfil de acesso"
                value={editando.perfil}
                onChange={mudar("perfil")}
                opcoes={PERFIS}
                disabled={editando.id === user.id}
              />
              <Campo
                rotulo={editando.id ? "Nova senha" : "Senha"}
                type="password"
                autoComplete="new-password"
                required={!editando.id}
                value={editando.senha}
                onChange={mudar("senha")}
                dica={editando.id ? "Deixe em branco para manter a senha atual." : undefined}
              />
            </div>
            <p className="app-message" role="alert">{erroFormulario}</p>
            <div className="app-form-actions">
              <button type="button" className="app-button app-button-ghost" onClick={fechar}>Cancelar</button>
              <button type="submit" className="app-button" disabled={enviando}>
                {enviando ? "Salvando…" : editando.id ? "Salvar alterações" : "Cadastrar usuário"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {excluindo && (
        <Modal titulo="Excluir usuário" estreito onClose={fechar}>
          <p>
            Excluir definitivamente o cadastro de <strong>{excluindo.nome}</strong>? Os favoritos
            desse usuário serão apagados. Esta ação não pode ser desfeita. Se a intenção for apenas
            bloquear o acesso, prefira desativar a conta.
          </p>
          <p className="app-message" role="alert">{erroFormulario}</p>
          <div className="app-form-actions">
            <button type="button" className="app-button app-button-ghost" onClick={fechar}>Cancelar</button>
            <button type="button" className="app-button app-button-danger" disabled={enviando} onClick={excluir}>
              {enviando ? "Excluindo…" : "Excluir usuário"}
            </button>
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}
