import { useCallback, useEffect, useState } from "react";
import { Trash2, UserCheck, UserX } from "lucide-react";
import AppLayout from "../components/AppLayout";
import Campo from "../components/Campo";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { PERFIS, atualizarUsuario, excluirUsuario, listarUsuarios, rotuloPerfil } from "../services/usuarios";
import { maskCpf, maskPhone } from "../utils/registration";
import { mensagemDeErro } from "../utils/erros";
import { recursos } from "../utils/recursos";

// Gestão de usuários pelo administrador (RF001, RN005): pesquisa, mudança de
// perfil, desativação e reativação de contas e exclusão definitiva.
// A pesquisa por nome ou e-mail é feita pela API; os filtros de perfil e
// situação são aplicados aqui, sobre a lista recebida.
export default function AdminUsuarios() {
  const { user } = useAuth();
  const [texto, setTexto] = useState("");
  const [perfil, setPerfil] = useState("");
  const [situacao, setSituacao] = useState("");
  const [usuarios, setUsuarios] = useState(null);
  const [erro, setErro] = useState("");
  const [excluindo, setExcluindo] = useState(null);
  const [erroExclusao, setErroExclusao] = useState("");
  const [enviando, setEnviando] = useState(false);
  // Mudança pendente de confirmação: { usuario, dados: { perfil } | { ativo } }
  const [mudanca, setMudanca] = useState(null);
  const [erroMudanca, setErroMudanca] = useState("");
  const [aviso, setAviso] = useState("");

  const carregar = useCallback(
    (signal) =>
      listarUsuarios(texto, signal)
        .then((dados) => {
          setUsuarios(dados);
          setErro("");
        })
        .catch((error) => {
          if (!signal?.aborted) setErro(mensagemDeErro(error, "Não foi possível carregar os usuários."));
        }),
    [texto],
  );

  // Pequeno atraso para não consultar a API a cada tecla
  useEffect(() => {
    const controller = new AbortController();
    const espera = setTimeout(() => carregar(controller.signal), 300);
    return () => {
      clearTimeout(espera);
      controller.abort();
    };
  }, [carregar]);

  const fechar = useCallback(() => {
    setExcluindo(null);
    setErroExclusao("");
  }, []);

  const excluir = async () => {
    setEnviando(true);
    try {
      await excluirUsuario(excluindo.id);
      fechar();
      await carregar();
    } catch (error) {
      setErroExclusao(mensagemDeErro(error, "Não foi possível excluir o usuário."));
    } finally {
      setEnviando(false);
    }
  };

  const fecharMudanca = useCallback(() => {
    setMudanca(null);
    setErroMudanca("");
  }, []);

  const aplicarMudanca = async () => {
    setEnviando(true);
    try {
      const atualizado = await atualizarUsuario(mudanca.usuario.id, mudanca.dados);
      setUsuarios((atuais) => atuais?.map((item) => (item.id === atualizado.id ? atualizado : item)));
      setAviso(
        "perfil" in mudanca.dados
          ? `${atualizado.nome} agora é ${rotuloPerfil(atualizado.perfil).toLowerCase()}.`
          : `Conta de ${atualizado.nome} ${atualizado.ativo ? "reativada" : "desativada"}.`,
      );
      fecharMudanca();
    } catch (error) {
      setErroMudanca(mensagemDeErro(error, "Não foi possível salvar a alteração."));
    } finally {
      setEnviando(false);
    }
  };

  const pedir = (usuario, dados) => {
    setAviso("");
    setMudanca({ usuario, dados });
  };

  const visiveis = usuarios?.filter(
    (usuario) =>
      (!perfil || usuario.perfil === perfil) &&
      (!situacao || String(usuario.ativo) === situacao),
  );

  return (
    <AppLayout>
      <div className="app-page-header">
        <div>
          <span className="app-eyebrow">Administração</span>
          <h1 className="app-title">Gerenciar <em>usuários.</em></h1>
        </div>
      </div>

      <div className="app-toolbar" role="search">
        <Campo rotulo="Pesquisar" type="search" placeholder="Nome ou e-mail" value={texto} onChange={(event) => setTexto(event.target.value)} />
        <Campo rotulo="Perfil" value={perfil} onChange={(event) => setPerfil(event.target.value)} opcoes={[{ valor: "", rotulo: "Todos" }, ...PERFIS]} />
        <Campo
          rotulo="Situação"
          value={situacao}
          onChange={(event) => setSituacao(event.target.value)}
          opcoes={[
            { valor: "", rotulo: "Todas" },
            { valor: "true", rotulo: "Ativas" },
            { valor: "false", rotulo: "Desativadas" },
          ]}
        />
      </div>

      <p className="app-message" role="alert">{erro}</p>
      <p className="app-message is-success" role="status">{aviso}</p>
      {usuarios === null && !erro && <p className="app-count">Carregando…</p>}
      {visiveis?.length === 0 && (
        <div className="app-empty"><strong>Nenhum usuário encontrado.</strong></div>
      )}

      {visiveis?.length > 0 && (
        <>
          <p className="app-count" role="status">
            {visiveis.length} {visiveis.length === 1 ? "usuário" : "usuários"}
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
                {visiveis.map((usuario) => {
                  const eu = usuario.id === user.id;
                  return (
                    <tr key={usuario.id}>
                      <td>
                        <strong>{usuario.nome}{eu && " (você)"}</strong>
                        <small>{usuario.email}</small>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>{maskCpf(usuario.cpf) || "—"}</td>
                      <td style={{ whiteSpace: "nowrap" }}>{maskPhone(usuario.telefone) || "—"}</td>
                      <td>
                        {eu || !recursos.usuarios ? (
                          rotuloPerfil(usuario.perfil)
                        ) : (
                          <select
                            className="app-inline-select"
                            aria-label={`Perfil de ${usuario.nome}`}
                            value={usuario.perfil}
                            onChange={(event) => pedir(usuario, { perfil: event.target.value })}
                          >
                            {PERFIS.map((opcao) => (
                              <option key={opcao.valor} value={opcao.valor}>{opcao.rotulo}</option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td>
                        <span className={`app-chip ${usuario.ativo ? "is-on" : "is-off"}`}>
                          {usuario.ativo ? "Ativa" : "Desativada"}
                        </span>
                      </td>
                      <td>
                        <div className="app-row-actions">
                          {!eu && recursos.usuarios && (
                            <button
                              type="button"
                              className="app-icon-button"
                              aria-label={`${usuario.ativo ? "Desativar" : "Reativar"} a conta de ${usuario.nome}`}
                              title={usuario.ativo ? "Desativar conta" : "Reativar conta"}
                              onClick={() => pedir(usuario, { ativo: !usuario.ativo })}
                            >
                              {usuario.ativo ? <UserX size={16} aria-hidden="true" /> : <UserCheck size={16} aria-hidden="true" />}
                            </button>
                          )}
                          {!eu && (
                            <button type="button" className="app-icon-button is-danger" aria-label={`Excluir ${usuario.nome}`} title="Excluir" onClick={() => setExcluindo(usuario)}>
                              <Trash2 size={16} aria-hidden="true" />
                            </button>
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

      {mudanca && (
        <Modal titulo={"perfil" in mudanca.dados ? "Mudar perfil" : mudanca.dados.ativo ? "Reativar conta" : "Desativar conta"} estreito onClose={fecharMudanca}>
          <p>
            {"perfil" in mudanca.dados ? (
              <>
                Mudar o perfil de <strong>{mudanca.usuario.nome}</strong> de{" "}
                {rotuloPerfil(mudanca.usuario.perfil).toLowerCase()} para{" "}
                <strong>{rotuloPerfil(mudanca.dados.perfil).toLowerCase()}</strong>?
                {mudanca.dados.perfil === "ADMINISTRADOR" && " Essa pessoa poderá gerenciar o acervo e os usuários."}
              </>
            ) : mudanca.dados.ativo ? (
              <>Reativar a conta de <strong>{mudanca.usuario.nome}</strong>? Essa pessoa volta a entrar na biblioteca.</>
            ) : (
              <>Desativar a conta de <strong>{mudanca.usuario.nome}</strong>? Essa pessoa não conseguirá entrar até a conta ser reativada.</>
            )}
          </p>
          <p className="app-message" role="alert">{erroMudanca}</p>
          <div className="app-form-actions">
            <button type="button" className="app-button app-button-ghost" onClick={fecharMudanca}>Cancelar</button>
            <button
              type="button"
              className={`app-button${mudanca.dados.ativo === false ? " app-button-danger" : ""}`}
              disabled={enviando}
              onClick={aplicarMudanca}
            >
              {enviando ? "Salvando…" : "Confirmar"}
            </button>
          </div>
        </Modal>
      )}

      {excluindo && (
        <Modal titulo="Excluir usuário" estreito onClose={fechar}>
          <p>
            Excluir definitivamente o cadastro de <strong>{excluindo.nome}</strong>? Esta ação não
            pode ser desfeita.
          </p>
          <p className="app-message" role="alert">{erroExclusao}</p>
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
