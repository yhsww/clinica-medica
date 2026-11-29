import { useState } from "react";
import { requisicaoApi, obterMensagemDeErro } from "../api";

type Estrelas = 1 | 2 | 3 | 4 | 5;

type PropriedadesAvaliacaoForm = {
  consultaId: number;
  nomeMedico: string;
  onSubmitSuccess?: () => void;
};

export default function AvaliacaoForm({
  consultaId,
  nomeMedico,
  onSubmitSuccess,
}: PropriedadesAvaliacaoForm) {
  const [estrelas, definirEstrelas] = useState<Estrelas>(5);
  const [comentario, definirComentario] = useState("");
  const [carregando, definirCarregando] = useState(false);
  const [mensagem, definirMensagem] = useState<{
    texto: string;
    tipo: "sucesso" | "erro" | null;
  }>({
    texto: "",
    tipo: null,
  });

  const opcoesEstrelas: Estrelas[] = [1, 2, 3, 4, 5];

  async function aoSubmeter(evento: React.FormEvent) {
    evento.preventDefault();
    definirCarregando(true);
    definirMensagem({ texto: "", tipo: null });

    try {
      const resposta = await requisicaoApi("/avaliacoes", {
        method: "POST",
        body: JSON.stringify({ consultaId, estrelas, comentario }),
      });

      if (!resposta.ok) {
        definirMensagem({
          texto: await obterMensagemDeErro(resposta),
          tipo: "erro",
        });
        return;
      }

      definirMensagem({
        texto: "Avaliação enviada com sucesso!",
        tipo: "sucesso",
      });
      definirComentario("");
      definirEstrelas(5);
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch {
      definirMensagem({
        texto: "Não foi possível enviar a avaliação. Tente novamente.",
        tipo: "erro",
      });
    } finally {
      definirCarregando(false);
    }
  }

  return (
    <section className="secao">
      <h2>Avaliar consulta com {nomeMedico}</h2>

      {mensagem.texto && (
        <div
          role="alert"
          aria-live="assertive"
          className={`alerta ${mensagem.tipo === "sucesso" ? "alerta--sucesso" : "alerta--erro"}`}
        >
          {mensagem.texto}
        </div>
      )}

      {carregando ? (
        <p>Enviando avaliação...</p>
      ) : (
        <form onSubmit={aoSubmeter} className="formulario formulario--estreito">
          <div>
            <label>Nota</label>
            <div className="estrelas">
              {opcoesEstrelas.map((estrela) => (
                <button
                  key={estrela}
                  type="button"
                  className={`estrela ${estrela <= estrelas ? "estrela--ativa" : ""}`}
                >
                  {estrela}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label>Comentário (opcional)</label>
            <br />
            <textarea
              rows={3}
              className="campo campo--texto"
              value={comentario}
              onChange={(evento) => definirComentario(evento.target.value)}
              placeholder="Digite seu comentário..."
              aria-describedby="comentario-aux"
            />{" "}
            <small id="comentario-aux" className="ajuda">
              Máximo 255 caracteres
            </small>
          </div>

          <div className="acoes">
            <button
              type="submit"
              disabled={carregando}
              className="botao botao--bloco"
            >
              {carregando ? "Enviando..." : "Enviar avaliação"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
