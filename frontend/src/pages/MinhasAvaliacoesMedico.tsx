import { useEffect, useState } from "react";
import { obtterAvaliacoesMedico, type AvaliacaoDTO } from "../api";
import Topo from "../components/topo";

type PropriedadesTelaMinhasAvaliacoesMedico = {
  usuario: { papel: string; id: number };
  aoSair: () => void;
  atalhos: { rotulo: string; aoClicar: () => void }[];
  aoClicarUsuario?: () => void;
};

export default function TelaMinhasAvaliacoesMedico({
  usuario,
  aoSair,
  atalhos,
  aoClicarUsuario,
}: PropriedadesTelaMinhasAvaliacoesMedico) {
  const [avaliacoes, definirAvaliacoes] = useState<AvaliacaoDTO[]>([]);
  const [carregando, definirCarregando] = useState(true);
  const [media, definirMedia] = useState(0);

  useEffect(() => {
    let montado = true;

    (async () => {
      definirCarregando(true);
      try {
        const lista = await obtterAvaliacoesMedico(usuario.id);
        if (!montado) return;
        definirAvaliacoes(lista);
        if (lista.length > 0) {
          definirMedia(
            lista.reduce((soma, a) => soma + a.estrelas, 0) / lista.length
          );
        }
      } catch {
        if (!montado) return;
        definirAvaliacoes([]);
      } finally {
        if (montado) definirCarregando(false);
      }
    })();

    return () => {
      montado = false;
    };
  }, [usuario.id]);

  return (
    <>
      <Topo
        usuario={usuario as never}
        aoSair={aoSair}
        atalhos={atalhos}
        aoClicarUsuario={aoClicarUsuario}
      />
      <main className="pagina">
        <h1>Minhas avaliações</h1>

        {carregando ? (
          <p>Carregando...</p>
        ) : avaliacoes.length === 0 ? (
          <p className="vazio">Você ainda não tem avaliações.</p>
        ) : (
          <>
            <section className="bloco" style={{ marginBottom: 24 }}>
              <h2 style={{ marginTop: 0 }}>Média de estrelas</h2>
              <p style={{ fontSize: "2rem", fontWeight: 700 }}>
                {media.toFixed(1)}
              </p>
            </section>

            <section className="bloco">
              <h2 style={{ marginTop: 0 }}>Avaliações recebidas</h2>
              <ul className="lista-limpa">
                {avaliacoes.map((a) => (
                  <li key={a.id} className="cartao" style={{ marginBottom: 12 }}>
                    <p style={{ margin: "0 0 8px 0" }}>
                      Estrelas:
                      <strong>{a.estrelas}</strong>
                    </p>
                    {a.comentario && (
                      <p style={{ margin: "0 0 8px 0" }}>
                        <strong>Comentário:</strong> {a.comentario}
                      </p>
                    )}
                    <p style={{ margin: 0, fontSize: "0.85rem", opacity: 0.75 }}>
                      Consulta #{a.consultaId}{" "}
                      {a.dataHora
                        ? new Date(a.dataHora).toLocaleString("pt-BR")
                        : ""}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </main>
    </>
  );
}
