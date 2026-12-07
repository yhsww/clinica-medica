import { useState } from "react";
import type { FormEvent } from "react";
import { ErroApi, login } from "../api";
import type { Usuario } from "../types";
import { usarNotificacoes } from "../hooks/useNotificacoes";
import PainelAuth from "../components/PainelAuth";
import CampoAuth from "../components/CampoAuth";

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
  const { notificar } = usarNotificacoes();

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

  async function aoEnviarLogin(evento: FormEvent) {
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
      notificar(`Bem-vindo, ${usuario.nome}.`, "sucesso");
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
      <PainelAuth
          boasVindas="Primeira vez aqui?"
          textoApoio="Crie sua conta como paciente ou médico em poucos minutos."
          rotuloAcao="Cadastre-se"
          aoAcao={aoCadastrarSe}
          titulo="Entre na sua conta"
          subtitulo="Use seu e-mail e sua senha"
      >
        {mensagemDeFeedback.texto && (
            <div
                role="alert"
                aria-live="assertive"
                className={`auth__alerta ${
                    mensagemDeFeedback.tipo === "erro"
                        ? "auth__alerta--erro"
                        : "auth__alerta--sucesso"
                }`}
            >
              {mensagemDeFeedback.texto}
            </div>
        )}

        <form onSubmit={aoEnviarLogin} noValidate>
          <CampoAuth
              id="email"
              rotulo="E-mail"
              icone="email"
              erro={errosDeValidacao.email}
          >
            <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(evento) => definirEmail(evento.target.value)}
                required
                aria-invalid={!!errosDeValidacao.email}
                aria-describedby={errosDeValidacao.email ? "email-erro" : undefined}
                className="auth-entrada"
            />
          </CampoAuth>

          <CampoAuth
              id="password"
              rotulo="Senha"
              icone="senha"
              erro={errosDeValidacao.senha}
          >
            <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Sua senha"
                value={senha}
                onChange={(evento) => definirSenha(evento.target.value)}
                required
                aria-invalid={!!errosDeValidacao.senha}
                aria-describedby={
                  errosDeValidacao.senha ? "password-erro" : undefined
                }
                className="auth-entrada"
            />
          </CampoAuth>

          <div className="auth__acoes">
            <button type="submit" disabled={carregando} className="auth__botao">
              {carregando ? "Entrando..." : "Entrar"}
            </button>
          </div>
        </form>
      </PainelAuth>
  );
}