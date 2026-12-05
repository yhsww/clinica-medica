import { useState } from "react";
import { ErroApi, login } from "../api";
import type { Usuario } from "../types";

type PropriedadesTelaLogin = {
  aoEntrar: (usuario: Usuario, token: string) => void;
  aoCadastrarSe: () => void;
};

export default function TelaLogin({
  aoEntrar,
  aoCadastrarSe,
}: PropriedadesTelaLogin) {
  const [email, definirEmail] = useState("");
  const [senha, definirSenha] = useState("");
  const [carregando, definirCarregando] = useState(false);
  const [errosDeValidacao, definirErrosDeValidacao] = useState<{
    email?: string;
    senha?: string;
  }>({});
  const [mensagemDeFeedback, definirMensagemDeFeedback] = useState({
    texto: "",
    tipo: null as "sucesso" | "erro" | null,
  });

  function limparValidacao() {
    definirErrosDeValidacao({});
    definirMensagemDeFeedback({ texto: "", tipo: null });
  }

  function validarFormulario(): boolean {
    const novosErrosDeValidacao: { email?: string; senha?: string } = {};
    let valido = true;

    if (!email.trim()) {
      novosErrosDeValidacao.email = "Informe o e-mail.";
      valido = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      novosErrosDeValidacao.email = "E-mail inválido.";
      valido = false;
    }

    if (!senha) {
      novosErrosDeValidacao.senha = "Informe a senha.";
      valido = false;
    }

    definirErrosDeValidacao(novosErrosDeValidacao);
    return valido;
  }

  async function aoEnviarLogin(evento: React.FormEvent) {
    evento.preventDefault();
    limparValidacao();

    if (!validarFormulario()) {
      return;
    }

    definirCarregando(true);
    try {
      const dadosDaResposta = await login(email, senha);
      if (!dadosDaResposta.token) {
        throw new Error("Token não recebido.");
      }

      const usuario: Usuario = {
        id: dadosDaResposta.id,
        nome: dadosDaResposta.nome,
        email: dadosDaResposta.email,
        papel: dadosDaResposta.papel.toLowerCase() as Usuario["papel"],
      };
      aoEntrar(usuario, dadosDaResposta.token);
    } catch (erro) {
      definirMensagemDeFeedback({
        texto:
          erro instanceof ErroApi
            ? erro.message
            : "Erro ao fazer login. Tente novamente.",
        tipo: "erro",
      });
    } finally {
      definirCarregando(false);
    }
  }

  return (
    <main className="pagina">
      <h1>Login</h1>

      {mensagemDeFeedback.texto && (
        <div
          role="alert"
          aria-live="assertive"
          className={`alerta ${mensagemDeFeedback.tipo === "erro" ? "alerta--erro" : "alerta--sucesso"}`}
        >
          {mensagemDeFeedback.texto}
        </div>
      )}

      <form onSubmit={aoEnviarLogin} noValidate>
        <div className="formulario">
          <label htmlFor="email">E-mail</label>
          <br />
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(evento) => definirEmail(evento.target.value)}
            required
            aria-invalid={!!errosDeValidacao.email}
            className="campo campo--bloco"
          />
          {errosDeValidacao.email && (
            <span className="texto-erro">{errosDeValidacao.email}</span>
          )}
        </div>

        <div className="formulario">
          <label htmlFor="password">Senha</label>
          <br />
          <input
            id="password"
            name="password"
            type="password"
            value={senha}
            onChange={(evento) => definirSenha(evento.target.value)}
            required
            aria-invalid={!!errosDeValidacao.senha}
            className="campo campo--bloco"
          />
          {errosDeValidacao.senha && (
            <span className="texto-erro">{errosDeValidacao.senha}</span>
          )}
        </div>

        <button
          type="submit"
          disabled={carregando}
          className="botao botao--abaixo"
        >
          {carregando ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <button
        type="button"
        onClick={aoCadastrarSe}
        className="botao botao--topo"
      >
        Cadastrar-se
      </button>
    </main>
  );
}
