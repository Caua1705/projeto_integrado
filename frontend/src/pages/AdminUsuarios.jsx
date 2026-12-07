import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import AppLayout from "../components/AppLayout";
import Campo from "../components/Campo";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { PERFIS, excluirUsuario, listarUsuarios, rotuloPerfil } from "../services/usuarios";
import { maskCpf, maskPhone } from "../utils/registration";
import { mensagemDeErro } from "../utils/erros";

// Gestão de usuários pelo administrador (RF001): pesquisa e exclusão definitiva.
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
                      <td>{rotuloPerfil(usuario.perfil)}</td>
                      <td>
                        <span className={`app-chip ${usuario.ativo ? "is-on" : "is-off"}`}>
                          {usuario.ativo ? "Ativa" : "Desativada"}
                        </span>
                      </td>
                      <td>
                        <div className="app-row-actions">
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
