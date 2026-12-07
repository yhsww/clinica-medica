import ConsultasDoUsuario from "../components/ConsultasDoUsuario";
import Topo from "../components/topo";
import type { Usuario } from "../types";
import { useEffect, useState } from "react";
import AvaliacaoForm from "../components/AvaliacaoForm";
import {
  listarConsultasRealizadas,
  obterAvaliacaoDaConsulta,
} from "../api";

type ConsultaRealizada = {
  id: number;
  medicoNome: string;
  jaAvaliada: boolean;
};

type PropriedadesTelaPaciente = {
  usuario: Usuario;
  aoSair: () => void;
  atalhos: { rotulo: string; aoClicar: () => void }[];
  aoClicarUsuario?: () => void;
};

export default function TelaPaciente({
                                       usuario,
                                       aoSair,
                                       atalhos,
                                       aoClicarUsuario,
                                     }: PropriedadesTelaPaciente) {
  const [carregando, definirCarregando] = useState(true);
  const [consultasRealizadas, definirConsultasRealizadas] = useState<
      ConsultaRealizada[]
  >([]);
  const [chaveAtualizacao, definirChaveAtualizacao] = useState(0);

  useEffect(() => {
    async function carregarConsultasRealizadas() {
      try {
        definirCarregando(true);
        const todasConsultas = await listarConsultasRealizadas();

        const minhasConsultas = todasConsultas
            .filter((consulta) => consulta.pacienteId === usuario.id)
            .map((consulta) => ({
              id: consulta.id,
              medicoNome: consulta.medicoNome ?? "",
              jaAvaliada: false,
            }));

        const consultasComStatus: ConsultaRealizada[] = [];
        for (const consulta of minhasConsultas) {
          try {
            const avaliacao = await obterAvaliacaoDaConsulta(consulta.id);
            consulta.jaAvaliada = avaliacao !== null;
          } catch {
            // ...
          }
          consultasComStatus.push(consulta);
        }

        definirConsultasRealizadas(consultasComStatus);
      } catch {
        // ...
      } finally {
        definirCarregando(false);
      }
    }

    carregarConsultasRealizadas();
  }, [usuario.id, chaveAtualizacao]);

  function tentarRefetch() {
    definirChaveAtualizacao((chaveAtual) => chaveAtual + 1);
  }

  const pendentes = consultasRealizadas.filter((c) => !c.jaAvaliada);

  return (
      <>
        <Topo
            usuario={usuario}
            aoSair={aoSair}
            atalhos={atalhos}
            aoClicarUsuario={aoClicarUsuario}
        />

        <main className="pagina">
          <h1>Painel do paciente</h1>

          <ConsultasDoUsuario usuario={usuario} />

          {carregando ? (
              <p>Carregando...</p>
          ) : consultasRealizadas.length > 0 ? (
              <section className="cartao cartao--avaliacoes">
                <h2>Avaliar consultas</h2>

                {pendentes.length > 0 ? (
                    <>
                      <p>Conte como foi o seu atendimento.</p>
                      {pendentes.map((c) => (
                          <div key={c.id} className="item-avaliacao">
                            <p>
                              <strong>{c.medicoNome}</strong>
                            </p>
                            <AvaliacaoForm
                                consultaId={c.id}
                                nomeMedico={c.medicoNome}
                                onSubmitSuccess={tentarRefetch}
                            />
                          </div>
                      ))}
                    </>
                ) : (
                    <p className="texto-sucesso">
                      Todas as suas consultas já foram avaliadas. Obrigado!
                    </p>
                )}
              </section>
          ) : (
              <section className="cartao cartao--avaliacoes">
                <h2>Avaliações</h2>
                <p>Você ainda não tem consultas realizadas para avaliar.</p>
                <p className="nota-avaliacao">
                  <button
                      type="button"
                      className="link-acao"
                      onClick={() => window.location.reload()}
                  >
                    Avaliar a clínica
                  </button>
                </p>
              </section>
          )}
        </main>
      </>
  );
}