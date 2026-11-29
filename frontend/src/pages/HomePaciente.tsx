import ConsultasDoUsuario from "../components/ConsultasDoUsuario";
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
};

export default function TelaPaciente({
  usuario,
  aoSair,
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

  return (
    <main className="pagina">
      <h1>Home - Paciente</h1>
      <p>
        Bem-vindo, <strong>{usuario.nome}</strong>
      </p>
      <button
        onClick={aoSair}
        className="botao botao--abaixo"
      >
        Sair
      </button>
      <ConsultasDoUsuario usuario={usuario} />

      {carregando ? (
        <p>Carregando...</p>
      ) : consultasRealizadas.length > 0 ? (
        <div className="cartao cartao--avaliacoes">
          <h3>Você tem consulta(s) realizada(s).</h3>
          <p>Seja bem-vindo(a) à página de avaliações.</p>

          {consultasRealizadas.some((c) => !c.jaAvaliada) ? (
            consultasRealizadas
              .filter((c) => !c.jaAvaliada)
              .map((c) => (
                <div key={c.id} className="item-avaliacao">
                  <p>
                    <strong>{c.medicoNome}</strong> - Você pode avaliar esta
                    consulta
                  </p>
                  <AvaliacaoForm
                    consultaId={c.id}
                    nomeMedico={c.medicoNome}
                    onSubmitSuccess={tentarRefetch}
                  />
                </div>
              ))
          ) : (
            <p>Todas as suas consultas já foram avaliadas. Obrigado!</p>
          )}

          {consultasRealizadas.length > 0 &&
          !consultasRealizadas.some((c) => !c.jaAvaliada) ? (
            <p className="texto-sucesso">
              Todas as suas consultas já foram avaliadas.
            </p>
          ) : null}
        </div>
      ) : (
        <div className="cartao cartao--avaliacoes">
          <h3>Você tem consulta(s) realizada(s).</h3>
          <p>Seja bem-vindo(a) à página de avaliações.</p>
          <p className="nota-avaliacao">
            <a
              href="javascript:void(0)"
              onClick={() => window.location.reload()}
              className="link-acao"
            >
              Avaliar a clínica
            </a>
          </p>
        </div>
      )}
    </main>
  );
}
