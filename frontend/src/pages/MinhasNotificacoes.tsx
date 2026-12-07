import { useEffect, useState } from "react";
import {
  listarMinhaListaEspera,
  listarNotificacoes,
  marcarNotificacaoComoLida,
  type ListaEsperaDTO,
  type NotificacaoDto,
} from "../api";
import Topo from "../components/topo";

type PropriedadesTelaMinhasNotificacoes = {
  usuario: { papel: string };
  aoSair: () => void;
  atalhos: { rotulo: string; aoClicar: () => void }[];
  aoClicarUsuario?: () => void;
};

export default function TelaMinhasNotificacoes({
  usuario,
  aoSair,
  atalhos,
  aoClicarUsuario,
}: PropriedadesTelaMinhasNotificacoes) {
  const [notificacoesServidor, definirNotificacoesServidor] = useState<
    NotificacaoDto[]
  >([]);
  const [listaEspera, definirListaEspera] = useState<ListaEsperaDTO[]>([]);
  const [carregando, definirCarregando] = useState(true);

  async function carregar() {
    definirCarregando(true);
    try {
      const [notifs, espera] = await Promise.all([
        listarNotificacoes(false),
        listarMinhaListaEspera(),
      ]);
      definirNotificacoesServidor(notifs);
      definirListaEspera(espera);
    } catch {
      definirNotificacoesServidor([]);
      definirListaEspera([]);
    } finally {
      definirCarregando(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    carregar();
  }, []);

  async function aoMarcarLida(id: number) {
    try {
      await marcarNotificacaoComoLida(id);
      await carregar();
    } catch {
      // falha ao marcar como lida; não bloqueia a tela
    }
  }

  return (
    <>
      <Topo
        usuario={usuario as never}
        aoSair={aoSair}
        atalhos={atalhos}
        aoClicarUsuario={aoClicarUsuario}
      />
      <main className="pagina">
        <h1>Notificações</h1>

        {carregando ? (
          <p>Carregando...</p>
        ) : (
          <>
            <section className="bloco" style={{ marginBottom: 24 }}>
              <h2 style={{ marginTop: 0 }}>Notificações</h2>
              {notificacoesServidor.length === 0 ? (
                <p>Você não tem notificações.</p>
              ) : (
                <ul className="lista-limpa">
                  {notificacoesServidor.map((n) => (
                    <li
                      key={n.id}
                      className={`auth__alerta ${
                        n.lida ? "auth__alerta--sucesso" : "auth__alerta--erro"
                      }`}
                      style={{ marginBottom: 12, padding: 12 }}
                    >
                      <p style={{ margin: "0 0 6px 0" }}>{n.mensagem}</p>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "0.85rem",
                          opacity: 0.7,
                        }}
                      >
                        {new Date(n.dataHora).toLocaleString("pt-BR")}{" "}
                        {n.lida ? "(lida)" : ""}
                      </p>
                      {!n.lida && (
                        <button
                          type="button"
                          onClick={() => aoMarcarLida(n.id)}
                          className="botao"
                          style={{
                            marginTop: 8,
                            padding: "6px 14px",
                            fontSize: 0.9,
                          }}
                        >
                          Marcar como lida
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bloco">
              <h2 style={{ marginTop: 0 }}>Lista de espera</h2>
              {listaEspera.length === 0 ? (
                <p>Você não está em nenhuma lista de espera.</p>
              ) : (
                <ul className="lista-limpa">
                  {listaEspera.map((e) => (
                    <li
                      key={e.id}
                      className="cartao"
                      style={{ marginBottom: 12 }}
                    >
                      <h2 style={{ margin: "0 0 8px 0" }}>
                        {e.medicoNome ?? "Médico"}
                      </h2>
                      <p style={{ margin: "0 0 8px 0" }}>
                        Data:{" "}
                        {e.dataHora
                          ? new Date(e.dataHora).toLocaleString("pt-BR")
                          : "—"}
                      </p>
                      <p style={{ margin: 0, fontWeight: 600 }}>
                        Posição na fila: {e.posicao ?? "—"}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}
