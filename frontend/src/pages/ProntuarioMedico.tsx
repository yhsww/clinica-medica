import { useEffect, useState } from "react";
import {
  buscarProntuarioPorConsulta,
  listarConsultasMinhas,
  registrarProntuario,
  type ConsultaDTO,
  type ProntuarioDTO,
  type ProntuarioRequest,
} from "../api";
import Topo from "../components/topo";

type PropriedadesTelaProntuarioMedico = {
  usuario: { papel: string };
  aoSair: () => void;
  atalhos: { rotulo: string; aoClicar: () => void }[];
  aoClicarUsuario?: () => void;
};

export default function TelaProntuarioMedico({
  usuario,
  aoSair,
  atalhos,
  aoClicarUsuario,
}: PropriedadesTelaProntuarioMedico) {
  const [prontuarios, definirProntuarios] = useState<ProntuarioDTO[]>([]);
  const [consultas, definirConsultas] = useState<ConsultaDTO[]>([]);
  const [carregando, definirCarregando] = useState(true);
  const [erro, definirErro] = useState<string | null>(null);
  const [registrando, definindRegistrando] = useState(false);
  const [mensagem, definirMensagem] = useState<{
    texto: string;
    tipo: "sucesso" | "erro";
  } | null>(null);
  const [form, definirForm] = useState<ProntuarioRequest>({
    consultaId: 0,
    sintomas: "",
    diagnostico: "",
    tratamento: "",
    medicamentos: "",
    exames: "",
    observacoes: "",
  });

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    definirCarregando(true);
    definirErro(null);
    try {
      const consults = await listarConsultasMinhas();
      const consultasRealizadas = consults.filter(
        (c) => String(c.estado).toUpperCase() === "REALIZADA"
      );
      definirConsultas(consultasRealizadas);

      const pronts: ProntuarioDTO[] = [];
      for (const consulta of consultasRealizadas) {
        try {
          const prontuario = await buscarProntuarioPorConsulta(consulta.id!);
          pronts.push(prontuario);
        } catch {
          // prontuário indisponível; segue para o próximo
        }
      }
      definirProntuarios(pronts);

      const idsComProntuario = new Set(
        pronts.map((p) => p.consultaId)
      );
      const consultasSemProntuario = consultasRealizadas.filter(
        (c) => !idsComProntuario.has(c.id!)
      );
      definirConsultas(consultasSemProntuario);
    } catch (e) {
      definirErro("Não foi possível carregar consultas e prontuários.");
      definirProntuarios([]);
      definirConsultas([]);
      console.error(e);
    } finally {
      definirCarregando(false);
    }
  }

  async function aoRegistrar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!form.consultaId) {
      definirMensagem({ texto: "Selecione uma consulta.", tipo: "erro" });
      return;
    }
    definindRegistrando(true);
    try {
      await registrarProntuario(form);
      definirMensagem({ texto: "Prontuário registrado com sucesso.", tipo: "sucesso" });
      await carregar();
      definirForm({
        ...form,
        sintomas: "",
        diagnostico: "",
        tratamento: "",
        medicamentos: "",
        exames: "",
        observacoes: "",
      });
    } catch {
      definirMensagem({ texto: "Erro ao registrar prontuário.", tipo: "erro" });
    } finally {
      definindRegistrando(false);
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
        <h1>Prontuários</h1>

        {mensagem && (
          <p
            className={`auth__alerta auth__alerta--${mensagem.tipo}`}
            role="alert"
          >
            {mensagem.texto}
          </p>
        )}

        {erro && (
          <p className="auth__alerta auth__alerta--erro" role="alert">
            {erro}
          </p>
        )}

        {carregando ? (
          <p>Carregando...</p>
        ) : (
          <>
            {consultas.length === 0 ? (
              <p className="vazio">
                Você não tem consultas realizadas disponíveis para registrar um
                prontuário.
              </p>
            ) : (
              <section className="bloco">
                <h2 style={{ marginTop: 0 }}>Registrar prontuário</h2>
                <form
                  onSubmit={aoRegistrar}
                  className="formulario--estreito"
                  noValidate
                >
                  <label className="rotulo">Consulta realizada</label>
                  <select
                    className="campo campo--bloco"
                    value={form.consultaId}
                    onChange={(e) =>
                      definirForm({
                        ...form,
                        consultaId: Number(e.target.value),
                      })
                    }
                    required
                  >
                    <option value="0">Selecione uma consulta</option>
                    {consultas.map((c) => (
                      <option key={c.id} value={c.id}>
                        Consulta #{c.id} - {c.pacienteNome ?? "Paciente"} -{" "}
                        {new Date(c.dataHora).toLocaleDateString("pt-BR")}
                      </option>
                    ))}
                  </select>

                  <label className="rotulo">Sintomas</label>
                  <input
                    className="campo campo--bloco"
                    value={form.sintomas}
                    onChange={(e) =>
                      definirForm({ ...form, sintomas: e.target.value })
                    }
                    required
                  />

                  <label className="rotulo">Diagnóstico</label>
                  <input
                    className="campo campo--bloco"
                    value={form.diagnostico}
                    onChange={(e) =>
                      definirForm({ ...form, diagnostico: e.target.value })
                    }
                    required
                  />

                  <label className="rotulo">Tratamento</label>
                  <input
                    className="campo campo--bloco"
                    value={form.tratamento}
                    onChange={(e) =>
                      definirForm({ ...form, tratamento: e.target.value })
                    }
                  />

                  <label className="rotulo">Medicamentos</label>
                  <input
                    className="campo campo--bloco"
                    value={form.medicamentos}
                    onChange={(e) =>
                      definirForm({ ...form, medicamentos: e.target.value })
                    }
                  />

                  <label className="rotulo">Exames</label>
                  <input
                    className="campo campo--bloco"
                    value={form.exames}
                    onChange={(e) =>
                      definirForm({ ...form, exames: e.target.value })
                    }
                  />

                  <label className="rotulo">Observações</label>
                  <input
                    className="campo campo--bloco"
                    value={form.observacoes}
                    onChange={(e) =>
                      definirForm({ ...form, observacoes: e.target.value })
                    }
                  />

                  <div className="acoes" style={{ marginTop: 16 }}>
                    <button
                      type="submit"
                      className="botao"
                      disabled={registrando}
                    >
                      {registrando ? "Registrando..." : "Registrar prontuário"}
                    </button>
                  </div>
                </form>
              </section>
            )}
          </>
        )}

        <h2>Seus prontuários registrados</h2>

        {prontuarios.length === 0 ? (
          <p className="vazio">Você ainda não registrou prontuários.</p>
        ) : (
          <ul className="lista-limpa">
            {prontuarios.map((p) => (
              <li key={p.id} className="cartao" style={{ marginBottom: 16 }}>
                <h2 style={{ margin: "0 0 8px 0" }}>
                  Consulta #{p.consultaId}
                </h2>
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
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
