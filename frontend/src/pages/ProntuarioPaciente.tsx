import { useEffect, useState } from "react";
import { buscarMeusProntuarios, type ProntuarioDTO } from "../api";
import Topo from "../components/topo";

type PropriedadesTelaProntuarioPaciente = {
  usuario: { papel: string };
  aoSair: () => void;
  atalhos: { rotulo: string; aoClicar: () => void }[];
  aoClicarUsuario?: () => void;
};

export default function TelaProntuarioPaciente({
  usuario,
  aoSair,
  atalhos,
  aoClicarUsuario,
}: PropriedadesTelaProntuarioPaciente) {
  const [prontuarios, definirProntuarios] = useState<ProntuarioDTO[]>([]);
  const [carregando, definirCarregando] = useState(true);

  useEffect(() => {
    buscarMeusProntuarios()
      .then(definirProntuarios)
      .catch(() => definirProntuarios([]))
      .finally(() => definirCarregando(false));
  }, []);

  return (
    <>
      <Topo
        usuario={usuario as never}
        aoSair={aoSair}
        atalhos={atalhos}
        aoClicarUsuario={aoClicarUsuario}
      />
      <main className="pagina">
        <h1>Meus prontuários</h1>

        {carregando ? (
          <p>Carregando...</p>
        ) : prontuarios.length === 0 ? (
          <p className="vazio">Você ainda não tem prontuários registrados.</p>
        ) : (
          <ul className="lista-limpa">
            {prontuarios.map((p) => (
              <li key={p.id} className="cartao" style={{ marginBottom: 16 }}>
                <h2 style={{ margin: "0 0 8px 0" }}>
                  Consulta #{p.consultaId}
                </h2>
                <p style={{ margin: "0 0 8px 0" }}>
                  Médico: {p.medicoNome ?? "—"} | {p.especialidade ?? "—"}
                </p>
                <p style={{ margin: "0 0 8px 0" }}>
                  Data: {new Date(p.data).toLocaleString("pt-BR")}
                </p>
                <p style={{ margin: "0 0 8px 0" }}>
                  <strong>Sintomas:</strong> {p.sintomas}
                </p>
                <p style={{ margin: "0 0 8px 0" }}>
                  <strong>Diagnóstico:</strong> {p.diagnostico}
                </p>
                {p.tratamento && (
                  <p style={{ margin: "0 0 8px 0" }}>
                    <strong>Tratamento:</strong> {p.tratamento}
                  </p>
                )}
                {p.medicamentos && (
                  <p style={{ margin: "0 0 8px 0" }}>
                    <strong>Medicamentos:</strong> {p.medicamentos}
                  </p>
                )}
                {p.exames && (
                  <p style={{ margin: "0 0 8px 0" }}>
                    <strong>Exames:</strong> {p.exames}
                  </p>
                )}
                {p.observacoes && (
                  <p style={{ margin: "0 0 8px 0" }}>
                    <strong>Observações:</strong> {p.observacoes}
                  </p>
                )}
                {p.valorConsulta != null && (
                  <p style={{ margin: 0, fontWeight: 600 }}>
                    Valor: R$ {p.valorConsulta.toFixed(2)}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
