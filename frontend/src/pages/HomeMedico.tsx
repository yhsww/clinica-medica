import ConsultasDoUsuario from "../components/ConsultasDoUsuario";
import type { Usuario } from "../types";
import { useEffect, useState } from "react";
import { listarListaEspera } from "../api";
import type { ListaEsperaDTO } from "../api";

type PropriedadesTelaMedico = {
  usuario: Usuario;
  aoSair: () => void;
};

export default function TelaMedico({
  usuario,
  aoSair,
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
    <main className="pagina">
      <h1>Home - Médico</h1>
      <p>
        Bem-vindo, <strong>{usuario.nome}</strong>
      </p>
      <button
        onClick={aoSair}
        className="botao botao--abaixo"
      >
        Sair
      </button>
      <ConsultasDoUsuario usuario={usuario} />

      {carregando ? (
        <p>Carregando...</p>
      ) : listaEspera.length === 0 ? (
        <p>Nenhuma entrada na lista de espera.</p>
      ) : (
        <div className="cartao cartao--fila">
          <h3>Lista de Espera</h3>
          <p>Total de pacientes na fila: {listaEspera.length}</p>
          <ul className="lista-limpa">
            {listaEspera.map((item) => (
              <li key={item.id}>
                {item.pacienteNome} - Posição {item.posicao}
                <br />
                <small>
                  {item.dataHora
                    ? item.dataHora.replace("T", " ").slice(0, 16)
                    : "—"}
                </small>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
