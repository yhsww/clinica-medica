import { useEffect, useState } from "react";
import { obterEstatisticas } from "../../api";
import type { EstatisticasDTO } from "../../api";
import "./Admin.css";

export default function AdminRelatorios() {
  const [estatisticas, definirEstatisticas] = useState<EstatisticasDTO | null>(
      null,
  );
  const [carregando, definirCarregando] = useState(true);
  const [erro, definirErro] = useState<string | null>(null);

  useEffect(() => {
    async function carregarEstatisticas() {
      definirCarregando(true);
      try {
        const dados = await obterEstatisticas();
        definirEstatisticas(dados);
      } catch {
        definirErro("Não foi possível carregar as estatísticas.");
      } finally {
        definirCarregando(false);
      }
    }

    carregarEstatisticas();
  }, []);

  if (carregando) {
    return (
        <section className="secao">
          <div className="secao__cabecalho">
            <h2>Relatórios</h2>
          </div>
          <p className="carregando">Carregando...</p>
        </section>
    );
  }

  if (erro) {
    return (
        <section className="secao">
          <div className="secao__cabecalho">
            <h2>Relatórios</h2>
          </div>
          <p className="alerta alerta--erro" role="alert">
            {erro}
          </p>
        </section>
    );
  }

  if (!estatisticas) {
    return null;
  }

  const mediaGeral = estatisticas.mediaGeralAvaliacoes.toFixed(1);
  const mediaMelhorMedico =
      estatisticas.mediaMedicoMaisBemAvaliado != null
          ? estatisticas.mediaMedicoMaisBemAvaliado.toFixed(1)
          : "—";

  const maiorQuantidade = Math.max(
      1,
      ...estatisticas.consultasRealizadasPorMedico.map((item) => item.quantidade),
  );

  return (
      <section className="secao">
        <div className="secao__cabecalho">
          <h2>Relatórios</h2>
        </div>

        <div className="grid-estatisticas">
          <div className="card-estatistica">
            <div className="card-estatistica__valor">
              {estatisticas.totalConsultasRealizadas}
            </div>
            <div className="card-estatistica__rotulo">Consultas realizadas</div>
          </div>

          <div className="card-estatistica card-estatistica--verde">
            <div className="card-estatistica__valor">{mediaGeral}</div>
            <div className="card-estatistica__rotulo">
              Média geral de avaliações
            </div>
          </div>

          <div className="card-estatistica card-estatistica--lilas">
            <div className="card-estatistica__valor">{mediaMelhorMedico}</div>
            <div className="card-estatistica__rotulo">
              Média do médico mais bem avaliado
            </div>
          </div>

          <div className="card-estatistica card-estatistica--claro">
            <div className="card-estatistica__valor card-estatistica__valor--texto">
              {estatisticas.especialidadeMaisProcurada ?? "—"}
            </div>
            <div className="card-estatistica__rotulo">
              Especialidade mais procurada
            </div>
          </div>

          <div className="card-estatistica card-estatistica--escuro">
            <div className="card-estatistica__valor card-estatistica__valor--texto">
              {estatisticas.medicoMaisBemAvaliado ?? "—"}
            </div>
            <div className="card-estatistica__rotulo">
              Médico mais bem avaliado
            </div>
          </div>
        </div>

        <div className="secao__cabecalho">
          <h2>Consultas realizadas por médico</h2>
        </div>

        {estatisticas.consultasRealizadasPorMedico.length === 0 ? (
            <p className="vazio">Nenhuma consulta realizada ainda.</p>
        ) : (
            <div className="tabela-rolavel">
              <table className="tabela">
                <thead>
                <tr>
                  <th>Médico</th>
                  <th>Consultas realizadas</th>
                </tr>
                </thead>
                <tbody>
                {estatisticas.consultasRealizadasPorMedico.map((item) => (
                    <tr key={item.medicoId}>
                      <td>
                        <strong>{item.medicoNome}</strong>
                      </td>
                      <td>
                        {item.quantidade}
                        <span className="barra">
                      <span
                          style={{
                            width: `${(item.quantidade / maiorQuantidade) * 100}%`,
                          }}
                      />
                    </span>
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