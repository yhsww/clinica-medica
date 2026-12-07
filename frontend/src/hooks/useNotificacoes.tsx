/* eslint-disable react-hooks/rules-of-hooks */
import {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";
import {
  listarNotificacoes,
  marcarNotificacaoComoLida,
} from "../api";

export type TipoNotificacao = "sucesso" | "erro" | "aviso" | "info";

export interface Notificacao {
  id: string;
  tipo: TipoNotificacao;
  mensagem: string;
  backendId?: number;
}

interface NotificacaoContextoTipo {
  notificar: (
    mensagem: string,
    tipo?: TipoNotificacao,
    duracaoMs?: number
  ) => void;
  carregarNotificacoes: () => Promise<void>;
  lista: Notificacao[];
  remover: (id: string) => void;
}

const Contexto = createContext<NotificacaoContextoTipo | null>(null);

export function ProvedorNotificacoes({
  children,
}: {
  children: React.ReactNode;
}) {
  const [lista, definirLista] = useState<Notificacao[]>([]);

  const notificar = useCallback(
    (mensagem: string, tipo: TipoNotificacao = "info", duracaoMs = 5000) => {
      const id = crypto.randomUUID();
      definirLista((atual) => [...atual, { id, tipo, mensagem }]);
      setTimeout(() => {
        definirLista((atual) => atual.filter((n) => n.id !== id));
      }, duracaoMs);
    },
    []
  );

  const carregarNotificacoes = useCallback(async () => {
    try {
      const servidor = await listarNotificacoes(true);
      definirLista((atual) => {
        const idsLocais = new Set(atual.filter((n) => !n.backendId).map((n) => n.id));
        const vindasDoServidor = servidor
            .filter((n) => !n.lida)
            .map((n): Notificacao => ({
              id: String(n.id),
              tipo: "info",
              mensagem: n.mensagem,
              backendId: n.id,
            }));
        return [...atual.filter((n) => idsLocais.has(n.id)), ...vindasDoServidor];
      });
    } catch {
      // falha ao buscar notificações do servidor; mantém apenas as locais
    }
  }, []);

  const remover = useCallback(
    async (id: string) => {
      const alvo = lista.find((n) => n.id === id);
      if (alvo?.backendId != null) {
        try {
          await marcarNotificacaoComoLida(alvo.backendId);
        } catch {
          // falha ao marcar como lida no servidor; remove da lista local mesmo assim
        }
      }
      definirLista((atual) => atual.filter((n) => n.id !== id));
    },
    [lista]
  );

  return (
    <Contexto.Provider value={{ notificar, carregarNotificacoes, lista, remover }}>
      {children}
    </Contexto.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usarNotificacoes() {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error(
      "usarNotificacoes deve ser usado dentro de ProvedorNotificacoes"
    );
  }
  return contexto;
}
