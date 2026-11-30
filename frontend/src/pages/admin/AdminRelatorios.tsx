import { useEffect, useState } from "react";
import { obterEstatisticas } from "../../api";
import type { EstatisticasDTO } from "../../api";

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
        <h2>Relatórios</h2>
        <p>Carregando...</p>
      </section>
    );
  }

  if (erro) {
    return (
      <section className="secao">
        <h2>Relatórios</h2>
        <p className="alerta alerta--erro">{erro}</p>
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

  return (
    <section className="secao">
      <h2>Relatórios</h2>

      <div className="grid-estatisticas">
        <div className="card-estatistica">
          <div className="valor">{estatisticas.totalConsultasRealizadas}</div>
          <div className="rotulo">Consultas realizadas</div>
        </div>

        <div className="card-estatistica">
          <div className="valor">{mediaGeral}</div>
          <div className="rotulo">Média geral de avaliações</div>
        </div>

        <div className="card-estatistica card-estatistica--destaque">
          <div className="valor">{mediaMelhorMedico}</div>
          <div className="rotulo">Média do médico mais bem avaliado</div>
        </div>

        <div className="card-estatistica card-estatistica--destaque">
          <div className="valor">
            {estatisticas.especialidadeMaisProcurada ?? "—"}
          </div>
          <div className="rotulo">Especialidade mais procurada</div>
        </div>

        <div className="card-estatistica card-estatistica--destaque">
          <div className="valor">
            {estatisticas.medicoMaisBemAvaliado ?? "—"}
          </div>
          <div className="rotulo">Médico mais bem avaliado</div>
        </div>
      </div>

      <table className="tabela tabela-relatorios">
        <thead>
          <tr>
            <th>Médico</th>
            <th>Consultas realizadas</th>
          </tr>
        </thead>
        <tbody>
          {estatisticas.consultasRealizadasPorMedico.map((item) => (
            <tr key={item.medicoId}>
              <td>{item.medicoNome}</td>
              <td>{item.quantidade}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
