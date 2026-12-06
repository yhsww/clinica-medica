import { useCallback, useEffect, useState } from "react";
import { requisicaoApi } from "../../api";
import "./Admin.css";

type ListaDeEspera = {
  id: number;
  medicoId: number | null;
  medicoNome: string | null;
  pacienteId: number | null;
  pacienteNome: string | null;
  dataHora: string;
  posicao: number | null;
};

export default function AdminListaDeEspera() {
  const [lista, definirLista] = useState<ListaDeEspera[]>([]);
  const [medicos, definirMedicos] = useState<{ id: number; nome: string }[]>(
      [],
  );
  const [dataSelecionada, definirDataSelecionada] = useState<string>("");
  const [medicoSelecionado, definirMedicoSelecionado] = useState<number | null>(
      null,
  );
  const [carregando, definirCarregando] = useState(true);
  const [erro, definirErro] = useState<string | null>(null);

  async function carregarMedicos() {
    definirErro(null);
    try {
      const resposta = await requisicaoApi("/medicos");
      if (!resposta.ok) throw new Error("Erro ao carregar médicos");
      const medicosData = await resposta.json();
      definirMedicos(
          medicosData.map((m: { id: number; nome: string }) => ({
            id: m.id,
            nome: m.nome,
          })),
      );
    } catch {
      definirErro("Não foi possível carregar médicos.");
    }
  }

  const carregarListaEspera = useCallback(async () => {
    definirErro(null);
    try {
      let caminho = "/lista-espera";
      if (medicoSelecionado != null && dataSelecionada.length > 0) {
        caminho = `/lista-espera?medicoId=${medicoSelecionado}&data=${dataSelecionada}`;
      }
      const resposta = await requisicaoApi(caminho);
      if (!resposta.ok) throw new Error("Erro ao carregar lista de espera");
      definirLista(await resposta.json());
    } catch {
      definirErro("Não foi possível carregar a lista de espera.");
    }
  }, [medicoSelecionado, dataSelecionada]);

  useEffect(() => {
    async function inicializar() {
      definirCarregando(true);
      await carregarMedicos();
      await carregarListaEspera();
      definirCarregando(false);
    }

    inicializar();
  }, [carregarListaEspera]);

  async function excluirDaLista(id: number) {
    if (!window.confirm("Remover esta entrada da lista de espera?")) return;
    const resposta = await requisicaoApi(`/lista-espera/${id}`, {
      method: "DELETE",
    });
    if (!resposta.ok) {
      definirErro("Não foi possível remover entrada.");
      return;
    }
    await carregarListaEspera();
  }

  return (
      <section className="secao">
        <div className="secao__cabecalho">
          <h2>Lista de espera</h2>
          <span className="contagem">{lista.length}</span>
        </div>
        <p className="secao__apoio">
          Escolha um médico e uma data para filtrar. Sem os dois filtros, aparecem
          todas as filas.
        </p>

        {erro && (
            <p className="alerta alerta--erro" role="alert">
              {erro}
            </p>
        )}

        <div className="filtros">
          <div className="campo-form">
            <label htmlFor="espera-medico">Médico</label>
            <select
                id="espera-medico"
                className="campo"
                value={medicoSelecionado ?? ""}
                onChange={(evento) =>
                    definirMedicoSelecionado(Number(evento.target.value) || null)
                }
            >
              <option value="">Todos os médicos</option>
              {medicos.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
              ))}
            </select>
          </div>

          <div className="campo-form">
            <label htmlFor="espera-data">Data</label>
            <input
                id="espera-data"
                className="campo"
                type="date"
                value={dataSelecionada}
                onChange={(evento) => definirDataSelecionada(evento.target.value)}
            />
          </div>
        </div>

        {carregando ? (
            <p className="carregando">Carregando...</p>
        ) : lista.length === 0 ? (
            <p className="vazio">Nenhuma entrada na lista de espera.</p>
        ) : (
            <div className="tabela-rolavel">
              <table className="tabela">
                <thead>
                <tr>
                  <th>Posição</th>
                  <th>Paciente</th>
                  <th>Data e hora</th>
                  <th>Ações</th>
                </tr>
                </thead>
                <tbody>
                {lista.map((item) => (
                    <tr key={item.id}>
                      <td>
                    <span
                        className={`posicao${item.posicao === 1 ? " posicao--primeiro" : ""}`}
                    >
                      {item.posicao ?? "—"}
                    </span>
                      </td>
                      <td>{item.pacienteNome ?? "—"}</td>
                      <td>{item.dataHora.replace("T", " ").slice(0, 16)}</td>
                      <td>
                        <div className="acoes-tabela">
                          <button
                              className="botao botao--mini botao--perigo"
                              onClick={() => excluirDaLista(item.id)}
                          >
                            Remover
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