import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { obterMensagemDeErro, requisicaoApi } from "../../api";
import { useOpcoesApi } from "../../hooks/useOpcoesApi";
import "./Admin.css";

type Medico = {
  id: number;
  nome: string;
  email: string;
  especialidade: string | null;
  valorConsultaParticular: number | null;
  planosAceitos: string[];
};

type FormularioMedico = {
  id: number | null;
  nome: string;
  email: string;
  especialidade: string;
  valorConsultaParticular: string;
  planosAceitos: string[];
};

const formularioMedicoVazio: FormularioMedico = {
  id: null,
  nome: "",
  email: "",
  especialidade: "",
  valorConsultaParticular: "",
  planosAceitos: [],
};

export default function AdminMedicos() {
  const especialidades = useOpcoesApi("/especialidades");
  const planosDeSaude = useOpcoesApi("/planos");
  const [medicos, definirMedicos] = useState<Medico[]>([]);
  const [carregando, definirCarregando] = useState(true);
  const [erro, definirErro] = useState<string | null>(null);
  const [formularioMedico, definirFormularioMedico] =
      useState<FormularioMedico>(formularioMedicoVazio);

  async function carregarMedicos() {
    definirErro(null);
    try {
      const resposta = await requisicaoApi("/medicos");

      if (!resposta.ok) {
        throw new Error("Erro ao carregar dados");
      }

      definirMedicos(await resposta.json());
    } catch {
      definirErro("Não foi possível carregar médicos.");
    }
  }

  useEffect(() => {
    async function carregarDadosIniciais() {
      definirCarregando(true);
      await carregarMedicos();
      definirCarregando(false);
    }

    carregarDadosIniciais();
  }, []);

  async function salvarMedico(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (formularioMedico.id == null) return;

    const resposta = await requisicaoApi(`/medicos/${formularioMedico.id}`, {
      method: "PUT",
      body: JSON.stringify({
        nome: formularioMedico.nome,
        email: formularioMedico.email,
        especialidade: formularioMedico.especialidade,
        valorConsultaParticular: Number(
            formularioMedico.valorConsultaParticular,
        ),
        planosAceitos: formularioMedico.planosAceitos,
      }),
    });

    if (!resposta.ok) {
      definirErro(await obterMensagemDeErro(resposta));
      return;
    }

    definirFormularioMedico(formularioMedicoVazio);
    await carregarMedicos();
  }

  function alternarPlano(plano: string) {
    const jaMarcado = formularioMedico.planosAceitos.includes(plano);

    definirFormularioMedico({
      ...formularioMedico,
      planosAceitos: jaMarcado
          ? formularioMedico.planosAceitos.filter((item) => item !== plano)
          : [...formularioMedico.planosAceitos, plano],
    });
  }

  async function excluirMedico(id: number) {
    if (!window.confirm("Excluir este médico?")) return;

    const resposta = await requisicaoApi(`/medicos/${id}`, {
      method: "DELETE",
    });

    if (!resposta.ok) {
      definirErro(await obterMensagemDeErro(resposta));
      return;
    }

    if (formularioMedico.id === id)
      definirFormularioMedico(formularioMedicoVazio);
    await carregarMedicos();
  }

  return (
      <section className="secao">
        <div className="secao__cabecalho">
          <h2>Médicos cadastrados</h2>
          <span className="contagem">{medicos.length}</span>
        </div>

        {erro && (
            <p className="alerta alerta--erro" role="alert">
              {erro}
            </p>
        )}

        {formularioMedico.id != null && (
            <form onSubmit={salvarMedico} className="painel-form">
              <h3 className="painel-form__titulo">Editar médico</h3>

              <div className="grade-form">
                <div className="campo-form">
                  <label htmlFor="medico-nome">Nome</label>
                  <input
                      id="medico-nome"
                      className="campo"
                      placeholder="Nome"
                      value={formularioMedico.nome}
                      onChange={(evento) =>
                          definirFormularioMedico({
                            ...formularioMedico,
                            nome: evento.target.value,
                          })
                      }
                  />
                </div>

                <div className="campo-form">
                  <label htmlFor="medico-email">E-mail</label>
                  <input
                      id="medico-email"
                      className="campo"
                      placeholder="E-mail"
                      type="email"
                      value={formularioMedico.email}
                      onChange={(evento) =>
                          definirFormularioMedico({
                            ...formularioMedico,
                            email: evento.target.value,
                          })
                      }
                  />
                </div>

                <div className="campo-form">
                  <label htmlFor="medico-especialidade">Especialidade</label>
                  <select
                      id="medico-especialidade"
                      className="campo"
                      value={formularioMedico.especialidade}
                      onChange={(evento) =>
                          definirFormularioMedico({
                            ...formularioMedico,
                            especialidade: evento.target.value,
                          })
                      }
                  >
                    {especialidades.map((especialidade) => (
                        <option key={especialidade} value={especialidade}>
                          {especialidade}
                        </option>
                    ))}
                  </select>
                </div>

                <div className="campo-form">
                  <label htmlFor="medico-valor">Valor da consulta</label>
                  <input
                      id="medico-valor"
                      className="campo"
                      placeholder="0,00"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formularioMedico.valorConsultaParticular}
                      onChange={(evento) =>
                          definirFormularioMedico({
                            ...formularioMedico,
                            valorConsultaParticular: evento.target.value,
                          })
                      }
                  />
                </div>

                <fieldset className="grupo-planos">
                  <legend>Planos aceitos</legend>
                  {planosDeSaude.length === 0 ? (
                      <p className="secao__apoio">Nenhum plano disponível.</p>
                  ) : (
                      <div className="opcoes-plano">
                        {planosDeSaude.map((plano) => (
                            <label key={plano} className="caixa-plano">
                              <input
                                  type="checkbox"
                                  checked={formularioMedico.planosAceitos.includes(plano)}
                                  onChange={() => alternarPlano(plano)}
                              />
                              {plano}
                            </label>
                        ))}
                      </div>
                  )}
                  <p className="grupo-planos__dica">
                    Sem nenhum plano marcado, o médico atende só particular.
                  </p>
                </fieldset>
              </div>

              <div className="painel-form__acoes">
                <button type="submit" className="botao">
                  Salvar alterações
                </button>
                <button
                    type="button"
                    className="botao botao--contorno"
                    onClick={() => definirFormularioMedico(formularioMedicoVazio)}
                >
                  Cancelar
                </button>
              </div>
            </form>
        )}

        {carregando ? (
            <p className="carregando">Carregando...</p>
        ) : medicos.length === 0 ? (
            <p className="vazio">Nenhum médico cadastrado.</p>
        ) : (
            <div className="tabela-rolavel">
              <table className="tabela">
                <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Especialidade</th>
                  <th>Consulta particular</th>
                  <th>Planos aceitos</th>
                  <th>Ações</th>
                </tr>
                </thead>
                <tbody>
                {medicos.map((medico) => (
                    <tr key={medico.id}>
                      <td>
                        <strong>{medico.nome}</strong>
                      </td>
                      <td>{medico.email}</td>
                      <td>{medico.especialidade ?? "-"}</td>
                      <td>
                        {medico.valorConsultaParticular != null
                            ? "R$ " + medico.valorConsultaParticular.toFixed(2)
                            : "-"}
                      </td>
                      <td>
                        <div className="selos">
                          {(medico.planosAceitos ?? []).length > 0 ? (
                              medico.planosAceitos.map((plano) => (
                                  <span key={plano} className="selo selo--plano">
                            {plano}
                          </span>
                              ))
                          ) : (
                              <span className="selo selo--particular">
                          Só particular
                        </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="acoes-tabela">
                          <button
                              className="botao botao--mini botao--contorno"
                              onClick={() =>
                                  definirFormularioMedico({
                                    id: medico.id,
                                    nome: medico.nome,
                                    email: medico.email,
                                    especialidade:
                                        medico.especialidade &&
                                        especialidades.includes(medico.especialidade)
                                            ? medico.especialidade
                                            : (especialidades[0] ?? ""),
                                    valorConsultaParticular:
                                        medico.valorConsultaParticular?.toString() ?? "",
                                    planosAceitos: medico.planosAceitos ?? [],
                                  })
                              }
                          >
                            Editar
                          </button>
                          <button
                              className="botao botao--mini botao--perigo"
                              onClick={() => excluirMedico(medico.id)}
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