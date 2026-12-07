import type { Notificacao, TipoNotificacao } from "../hooks/useNotificacoes";

type Props = {
  lista: Notificacao[];
  remover: (id: string) => void;
};

const ICONE_POR_TIPO: Record<TipoNotificacao, string> = {
  sucesso: "✔",
  erro: "✖",
  aviso: "⚠",
  info: "ℹ",
};

export default function Notificacoes({ lista, remover }: Props) {
  return (
    <div className="notificacoes" aria-label="Notificações">
      {lista.map((n) => (
        <div
          key={n.id}
          className={`notificacao notificacao--${n.tipo}`}
          role="alert"
          aria-live="polite"
        >
          <span aria-hidden="true">{ICONE_POR_TIPO[n.tipo]}</span>
          <span>{n.mensagem}</span>
          <button
            type="button"
            onClick={() => remover(n.id)}
            aria-label="Fechar notificação"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
