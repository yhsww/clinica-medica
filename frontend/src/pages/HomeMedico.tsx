import ConsultasDoUsuario from "../components/ConsultasDoUsuario";
import Topo from "../components/topo";
import type { Usuario } from "../types";
import { useEffect, useState } from "react";
import { listarListaEspera } from "../api";
import type { ListaEsperaDTO } from "../api";

type PropriedadesTelaMedico = {
    usuario: Usuario;
    aoSair: () => void;
    atalhos: { rotulo: string; aoClicar: () => void }[];
    aoClicarUsuario?: () => void;
};

export default function TelaMedico({
                                       usuario,
                                       aoSair,
                                       atalhos,
                                       aoClicarUsuario,
                                   }: PropriedadesTelaMedico) {
    const [listaEspera, definirListaEspera] = useState<ListaEsperaDTO[]>([]);
    const [carregando, definirCarregando] = useState(true);

    useEffect(() => {
        async function inicializar() {
            definirCarregando(true);
            try {
                const dataHoje = new Date().toISOString().split("T")[0];
                const entradas = await listarListaEspera(usuario.id, dataHoje);
                definirListaEspera(entradas);
            } catch {
                // ...
            }
            definirCarregando(false);
        }

        inicializar();
    }, [usuario.id]);

    return (
        <>
            <Topo
                usuario={usuario}
                aoSair={aoSair}
                atalhos={atalhos}
                aoClicarUsuario={aoClicarUsuario}
            />

            <main className="pagina">
                <h1>Painel do médico</h1>

                <ConsultasDoUsuario usuario={usuario} />

                {carregando ? (
                    <p>Carregando...</p>
                ) : listaEspera.length === 0 ? (
                    <p className="vazio">Nenhum paciente na fila de espera hoje.</p>
                ) : (
                    <section className="cartao cartao--fila">
                        <h2>Fila de espera de hoje</h2>
                        <p>
                            {listaEspera.length === 1
                                ? "1 paciente aguardando."
                                : `${listaEspera.length} pacientes aguardando.`}
                        </p>

                        <ul className="fila">
                            {listaEspera.map((item) => (
                                <li key={item.id}>
                  <span
                      className={`fila__posicao${
                          item.posicao === 1 ? " fila__posicao--proximo" : ""
                      }`}
                      title={item.posicao === 1 ? "Próximo da fila" : undefined}
                  >
                    {item.posicao}
                  </span>
                                    <strong>{item.pacienteNome}</strong>
                                    <span className="fila__hora">
                    {item.dataHora
                        ? item.dataHora.replace("T", " ").slice(0, 16)
                        : "—"}
                  </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </main>
        </>
    );
}