import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { obterMensagemDeErro, requisicaoApi } from "../api";
import type { Usuario } from "../types";

type Medico = {
  id: number;
  nome: string;
};

type Consulta = {
  id: number;
  medicoId: number | null;
  medicoNome: string | null;
  pacienteId: number | null;
  pacienteNome: string | null;
  dataHora: string;
  estado: "AGENDADA" | "CANCELADA" | "REALIZADA";
  valorCobrado: number | null;
};

type PropriedadesConsultasDoUsuario = {
  usuario: Usuario;
};

export default function ConsultasDoUsuario({
  usuario,
}: PropriedadesConsultasDoUsuario) {
  const ehPaciente = usuario.papel === "paciente";
  const [consultas, definirConsultas] = useState<Consulta[]>([]);
  const [medicos, definirMedicos] = useState<Medico[]>([]);
  const [medicoSelecionadoId, definirMedicoSelecionadoId] = useState("");
  const [dataHoraSelecionada, definirDataHoraSelecionada] = useState("");
  const [erro, definirErro] = useState<string | null>(null);
  const [carregando, definirCarregando] = useState(true);

  const carregarDados = useCallback(async () => {
    definirErro(null);
    try {
      const [respostaConsultas, respostaMedicos] = await Promise.all([
        requisicaoApi("/consultas"),
        requisicaoApi("/medicos"),
      ]);

      if (!respostaConsultas.ok || !respostaMedicos.ok) {
        throw new Error("Erro ao carregar dados");
      }

      const todasAsConsultas: Consulta[] = await respostaConsultas.json();
      definirConsultas(
        todasAsConsultas.filter((consulta) =>
          ehPaciente
            ? consulta.pacienteId === usuario.id
            : consulta.medicoId === usuario.id,
        ),
      );
      definirMedicos(await respostaMedicos.json());
    } catch {
      definirErro("Não foi possível carregar as consultas.");
    }
  }, [ehPaciente, usuario.id]);

  useEffect(() => {
    async function carregarDadosIniciais() {
      definirCarregando(true);
      await carregarDados();
      definirCarregando(false);
    }

    carregarDadosIniciais();
  }, [carregarDados]);

  async function agendarConsulta(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!medicoSelecionadoId || !dataHoraSelecionada) {
      definirErro("Informe o médico e a data da consulta.");
      return;
    }

    const resposta = await requisicaoApi("/consultas", {
      method: "POST",
      body: JSON.stringify({
        medicoId: Number(medicoSelecionadoId),
        pacienteId: usuario.id,
        dataHora:
          dataHoraSelecionada.length === 16
            ? `${dataHoraSelecionada}:00`
            : dataHoraSelecionada,
      }),
    });

    if (!resposta.ok) {
      definirErro(await obterMensagemDeErro(resposta));
      return;
    }

    definirMedicoSelecionadoId("");
    definirDataHoraSelecionada("");
    await carregarDados();
  }

  async function alterarEstadoDaConsulta(
    id: number,
    acaoDaConsulta: "cancelar" | "realizar",
  ) {
    const resposta = await requisicaoApi(`/consultas/${id}/${acaoDaConsulta}`, {
      method: "POST",
    });

    if (!resposta.ok) {
      definirErro(await obterMensagemDeErro(resposta));
      return;
    }

    await carregarDados();
  }

  return (
    <section className="secao">
      <h2>Minhas consultas</h2>

      {erro && <p className="alerta alerta--erro">{erro}</p>}

      {ehPaciente && (
        <form onSubmit={agendarConsulta} className="formulario">
          <div>
            <label htmlFor="agendar-medico" className="rotulo">
              Médico
            </label>
            <select
              id="agendar-medico"
              className="campo campo--bloco"
              value={medicoSelecionadoId}
              onChange={(evento) =>
                definirMedicoSelecionadoId(evento.target.value)
              }
            >
              <option value="">Selecione...</option>
              {medicos.map((medico) => (
                <option key={medico.id} value={medico.id}>
                  {medico.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="agendar-data" className="rotulo">
              Data e hora
            </label>
            <input
              id="agendar-data"
              type="datetime-local"
              className="campo campo--bloco"
              value={dataHoraSelecionada}
              onChange={(evento) =>
                definirDataHoraSelecionada(evento.target.value)}
            />
          </div>
          <button type="submit" className="botao botao--bloco botao--abaixo">
            Agendar consulta
          </button>
        </form>
      )}

      {carregando ? (
        <p>Carregando...</p>
      ) : consultas.length === 0 ? (
        <p>Nenhuma consulta cadastrada.</p>
      ) : (
        <table className="tabela">
          <thead>
            <tr>
              <th>Médico</th>
              <th>Paciente</th>
              <th>Data e hora</th>
              <th>Estado</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {consultas.map((consulta) => (
              <tr key={consulta.id}>
                <td>{consulta.medicoNome ?? "-"}</td>
                <td>{consulta.pacienteNome ?? "-"}</td>
                <td>{consulta.dataHora.replace("T", " ").slice(0, 16)}</td>
                <td>{consulta.estado}</td>
                <td>
                  {consulta.estado === "AGENDADA" && (
                    <>
                      <button
                        className="botao"
                        onClick={() =>
                          alterarEstadoDaConsulta(consulta.id, "cancelar")
                        }
                      >
                        Cancelar
                      </button>
                      {!ehPaciente && (
                        <button
                          className="botao"
                          onClick={() =>
                            alterarEstadoDaConsulta(consulta.id, "realizar")
                          }
                        >
                          Concluir
                        </button>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
