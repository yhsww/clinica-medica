import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { obterMensagemDeErro, requisicaoApi } from "../../api";
import "./Admin.css";

type PropriedadesAdminConsultas = {
  aoAlterar: () => void;
};

type Medico = {
  id: number;
  nome: string;
};

type Paciente = {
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

type FormularioConsulta = {
  id: number | null;
  medicoId: string;
  pacienteId: string;
  dataHora: string;
};

const formularioConsultaVazio: FormularioConsulta = {
  id: null,
  medicoId: "",
  pacienteId: "",
  dataHora: "",
};

const ROTULO_ESTADO: Record<Consulta["estado"], string> = {
  AGENDADA: "Agendada",
  REALIZADA: "Realizada",
  CANCELADA: "Cancelada",
};

function dataHoraParaFormulario(dataHora: string): string {
  return dataHora.slice(0, 16);
}

function dataHoraParaApi(dataHora: string): string {
  return dataHora.length === 16 ? `${dataHora}:00` : dataHora;
}

export default function AdminConsultas({
                                         aoAlterar,
                                       }: PropriedadesAdminConsultas) {
  const [consultas, definirConsultas] = useState<Consulta[]>([]);
  const [medicos, definirMedicos] = useState<Medico[]>([]);
  const [pacientes, definirPacientes] = useState<Paciente[]>([]);
  const [formularioConsulta, definirFormularioConsulta] =
      useState<FormularioConsulta>(formularioConsultaVazio);
  const [erro, definirErro] = useState<string | null>(null);
  const [carregando, definirCarregando] = useState(true);

  async function carregarDados() {
    definirErro(null);
    try {
      const [respostaConsultas, respostaMedicos, respostaPacientes] =
          await Promise.all([
            requisicaoApi("/consultas"),
            requisicaoApi("/medicos"),
            requisicaoApi("/pacientes"),
          ]);

      if (
          !respostaConsultas.ok ||
          !respostaMedicos.ok ||
          !respostaPacientes.ok
      ) {
        throw new Error("Erro ao carregar dados");
      }

      definirConsultas(await respostaConsultas.json());
      definirMedicos(await respostaMedicos.json());
      definirPacientes(await respostaPacientes.json());
    } catch {
      definirErro("Não foi possível carregar consultas, médicos e pacientes.");
    }
  }

  useEffect(() => {
    async function carregarDadosIniciais() {
      definirCarregando(true);
      await carregarDados();
      definirCarregando(false);
    }

    carregarDadosIniciais();
  }, []);

  async function salvarConsulta(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (
        !formularioConsulta.medicoId ||
        !formularioConsulta.pacienteId ||
        !formularioConsulta.dataHora
    ) {
      definirErro("Informe médico, paciente e data da consulta.");
      return;
    }

    const corpoDaRequisicao = {
      medicoId: Number(formularioConsulta.medicoId),
      pacienteId: Number(formularioConsulta.pacienteId),
      dataHora: dataHoraParaApi(formularioConsulta.dataHora),
    };
    const metodoHttp = formularioConsulta.id == null ? "POST" : "PUT";
    const rota =
        formularioConsulta.id == null
            ? "/consultas"
            : `/consultas/${formularioConsulta.id}`;

    const resposta = await requisicaoApi(rota, {
      method: metodoHttp,
      body: JSON.stringify(corpoDaRequisicao),
    });

    if (!resposta.ok) {
      definirErro(await obterMensagemDeErro(resposta));
      return;
    }

    definirFormularioConsulta(formularioConsultaVazio);
    await carregarDados();
    aoAlterar();
  }

  async function alterarEstadoDaConsulta(
      id: number,
      acaoDaConsulta: "realizar" | "cancelar",
  ) {
    const resposta = await requisicaoApi(`/consultas/${id}/${acaoDaConsulta}`, {
      method: "POST",
    });

    if (!resposta.ok) {
      definirErro(await obterMensagemDeErro(resposta));
      return;
    }

    await carregarDados();
    aoAlterar();
  }

  async function excluirConsulta(id: number) {
    if (!window.confirm("Excluir esta consulta?")) return;

    const resposta = await requisicaoApi(`/consultas/${id}`, {
      method: "DELETE",
    });

    if (!resposta.ok) {
      definirErro(await obterMensagemDeErro(resposta));
      return;
    }

    if (formularioConsulta.id === id)
      definirFormularioConsulta(formularioConsultaVazio);
    await carregarDados();
    aoAlterar();
  }

  const editando = formularioConsulta.id != null;

  return (
      <section className="secao">
        <div className="secao__cabecalho">
          <h2>Consultas</h2>
          <span className="contagem">{consultas.length}</span>
        </div>

        {erro && (
            <p className="alerta alerta--erro" role="alert">
              {erro}
            </p>
        )}

        <form onSubmit={salvarConsulta} className="painel-form">
          <h3 className="painel-form__titulo">
            {editando ? "Editar consulta" : "Nova consulta"}
          </h3>

          <div className="grade-form">
            <div className="campo-form">
              <label htmlFor="consulta-medico">Médico</label>
              <select
                  id="consulta-medico"
                  className="campo"
                  value={formularioConsulta.medicoId}
                  onChange={(evento) =>
                      definirFormularioConsulta({
                        ...formularioConsulta,
                        medicoId: evento.target.value,
                      })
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

            <div className="campo-form">
              <label htmlFor="consulta-paciente">Paciente</label>
              <select
                  id="consulta-paciente"
                  className="campo"
                  value={formularioConsulta.pacienteId}
                  onChange={(evento) =>
                      definirFormularioConsulta({
                        ...formularioConsulta,
                        pacienteId: evento.target.value,
                      })
                  }
              >
                <option value="">Selecione...</option>
                {pacientes.map((paciente) => (
                    <option key={paciente.id} value={paciente.id}>
                      {paciente.nome}
                    </option>
                ))}
              </select>
            </div>

            <div className="campo-form">
              <label htmlFor="consulta-data">Data e hora</label>
              <input
                  id="consulta-data"
                  type="datetime-local"
                  className="campo"
                  value={formularioConsulta.dataHora}
                  onChange={(evento) =>
                      definirFormularioConsulta({
                        ...formularioConsulta,
                        dataHora: evento.target.value,
                      })
                  }
              />
            </div>
          </div>

          <div className="painel-form__acoes">
            <button type="submit" className="botao">
              Salvar consulta
            </button>
            {editando && (
                <button
                    type="button"
                    className="botao botao--contorno"
                    onClick={() => definirFormularioConsulta(formularioConsultaVazio)}
                >
                  Cancelar edição
                </button>
            )}
          </div>
        </form>

        {carregando ? (
            <p className="carregando">Carregando...</p>
        ) : consultas.length === 0 ? (
            <p className="vazio">Nenhuma consulta cadastrada.</p>
        ) : (
            <div className="tabela-rolavel">
              <table className="tabela">
                <thead>
                <tr>
                  <th>Médico</th>
                  <th>Paciente</th>
                  <th>Data e hora</th>
                  <th>Estado</th>
                  <th>Valor</th>
                  <th>Ações</th>
                </tr>
                </thead>
                <tbody>
                {consultas.map((consulta) => (
                    <tr key={consulta.id}>
                      <td>{consulta.medicoNome ?? "-"}</td>
                      <td>{consulta.pacienteNome ?? "-"}</td>
                      <td>{consulta.dataHora.replace("T", " ").slice(0, 16)}</td>
                      <td>
                    <span
                        className={`selo selo--${consulta.estado.toLowerCase()}`}
                    >
                      {ROTULO_ESTADO[consulta.estado]}
                    </span>
                      </td>
                      <td>
                        {consulta.valorCobrado != null
                            ? "R$ " + consulta.valorCobrado.toFixed(2)
                            : "-"}
                      </td>
                      <td>
                        <div className="acoes-tabela">
                          <button
                              className="botao botao--mini botao--contorno"
                              onClick={() =>
                                  definirFormularioConsulta({
                                    id: consulta.id,
                                    medicoId: String(consulta.medicoId ?? ""),
                                    pacienteId: String(consulta.pacienteId ?? ""),
                                    dataHora: dataHoraParaFormulario(consulta.dataHora),
                                  })
                              }
                          >
                            Editar
                          </button>
                          {consulta.estado === "AGENDADA" && (
                              <>
                                <button
                                    className="botao botao--mini"
                                    onClick={() =>
                                        alterarEstadoDaConsulta(consulta.id, "realizar")
                                    }
                                >
                                  Realizar
                                </button>
                                <button
                                    className="botao botao--mini botao--contorno"
                                    onClick={() =>
                                        alterarEstadoDaConsulta(consulta.id, "cancelar")
                                    }
                                >
                                  Cancelar consulta
                                </button>
                              </>
                          )}
                          <button
                              className="botao botao--mini botao--perigo"
                              onClick={() => excluirConsulta(consulta.id)}
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                ))}
                </tbody>
              </table>
            </div>
        )}
      </section>
  );
}