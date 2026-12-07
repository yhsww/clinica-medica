import { useEffect, useState } from "react";
import { buscarMedicos, listarEspecialidades, type MedicoBuscaDTO } from "../api";
import Topo from "../components/topo";

type PropriedadesTelaBuscaMedicos = {
  usuario: { papel: string };
  aoSair: () => void;
  atalhos: { rotulo: string; aoClicar: () => void }[];
  aoClicarUsuario?: () => void;
};

export default function TelaBuscaMedicos({
  usuario,
  aoSair,
  atalhos,
  aoClicarUsuario,
}: PropriedadesTelaBuscaMedicos) {
  const [medicos, definirMedicos] = useState<MedicoBuscaDTO[]>([]);
  const [carregando, definirCarregando] = useState(false);
  const [filtroNome, definirFiltroNome] = useState("");
  const [filtroEspecialidade, definirFiltroEspecialidade] = useState("");
  const [especialidades, definirEspecialidades] = useState<string[]>([]);

  useEffect(() => {
    listarEspecialidades()
      .then(definirEspecialidades)
      .catch(() => definirEspecialidades([]));
  }, []);

  async function buscar() {
    definirCarregando(true);
    try {
      const resultado = await buscarMedicos(
        filtroNome || undefined,
        filtroEspecialidade || undefined
      );
      definirMedicos(resultado);
    } catch {
      definirMedicos([]);
    } finally {
      definirCarregando(false);
    }
  }

  return (
    <>
      <Topo
        usuario={usuario as never}
        aoSair={aoSair}
        atalhos={atalhos}
        aoClicarUsuario={aoClicarUsuario}
      />

      <main className="pagina">
        <h1>Buscar médicos</h1>

        <div className="bloco">
          <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
            <input
              className="campo campo--bloco"
              placeholder="Nome do médico"
              value={filtroNome}
              onChange={(e) => definirFiltroNome(e.target.value)}
            />
            <select
              className="campo campo--bloco"
              value={filtroEspecialidade}
              onChange={(e) => definirFiltroEspecialidade(e.target.value)}
            >
              <option value="">Todas as especialidades</option>
              {especialidades.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
            <button
              className="botao"
              onClick={buscar}
              disabled={carregando}
            >
              {carregando ? "Buscando..." : "Buscar"}
            </button>
          </div>
        </div>

        {carregando ? (
          <p>Carregando...</p>
        ) : medicos.length === 0 ? (
          <p className="vazio">Nenhum médico encontrado.</p>
        ) : (
          <ul className="lista-limpa">
            {medicos.map((medico) => (
              <li key={medico.id} className="cartao" style={{ marginBottom: 12 }}>
                <h2 style={{ margin: "0 0 8px 0" }}>{medico.nome}</h2>
                <p style={{ margin: "0 0 8px 0" }}>
                  {medico.especialidade || "Especialidade não informada"}
                </p>
                <p style={{ margin: "0 0 8px 0" }}>
                  Valor da consulta particular:
                  {"R$ " + (medico.valorConsultaParticular ?? 0).toFixed(2)}
                </p>
                <p style={{ margin: "0 0 8px 0" }}>
                  Média de avaliações:
                  <strong>{medico.mediaEstrelas.toFixed(1)}</strong>
                </p>
                {medico.avaliacoesRecentes.length > 0 ? (
                  <>
                    <p style={{ margin: "0 0 8px 0" }}>
                      Avaliações recentes:
                    </p>
                    <ul style={{ paddingLeft: 20, margin: 0 }}>
                      {medico.avaliacoesRecentes.map((a) => (
                        <li key={a.id}>
                          {a.estrelas} estrelas{" "}
                          {a.comentario ? `— ${a.comentario}` : ""}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p style={{ margin: 0 }}>Sem avaliações recentes.</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
