import { useState } from "react";
import type { FormEvent } from "react";
import { ErroApi, cadastrarUsuario } from "../api";
import type { CadastroRequest } from "../api";
import { useOpcoesApi } from "../hooks/useOpcoesApi";
import { usarNotificacoes } from "../hooks/useNotificacoes";
import PainelAuth from "../components/PainelAuth";
import CampoAuth from "../components/CampoAuth";

type PropriedadesTelaCadastrarSe = {
  aoVoltar: () => void;
};

type TipoDeCadastro = "PACIENTE" | "MEDICO";

export default function TelaCadastrarSe({
                                          aoVoltar,
                                        }: PropriedadesTelaCadastrarSe) {
  const [tipoDeCadastro, definirTipoDeCadastro] =
      useState<TipoDeCadastro>("PACIENTE");
  const [nome, definirNome] = useState("");
  const [email, definirEmail] = useState("");
  const [senha, definirSenha] = useState("");
  const [idade, definirIdade] = useState("");
  const [planoSaude, definirPlanoSaude] = useState("");
  const [especialidade, definirEspecialidade] = useState("");
  const [valorConsultaParticular, definirValorConsultaParticular] =
      useState("");
  const [erro, definirErro] = useState<string | null>(null);
  const [sucesso, definirSucesso] = useState<string | null>(null);
  const [salvando, definirSalvando] = useState(false);

  const especialidades = useOpcoesApi("/especialidades");
  const planosDeSaude = useOpcoesApi("/planos");
  const { notificar } = usarNotificacoes();
  const ehMedico = tipoDeCadastro === "MEDICO";
  const especialidadeSelecionada = especialidade || especialidades[0] || "";

  function limparFormulario() {
    definirNome("");
    definirEmail("");
    definirSenha("");
    definirIdade("");
    definirPlanoSaude("");
    definirEspecialidade("");
    definirValorConsultaParticular("");
  }

  async function aoEnviarCadastro(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    definirErro(null);
    definirSucesso(null);
    definirSalvando(true);

    const corpoDaRequisicao: CadastroRequest = ehMedico
        ? {
          nome,
          email,
          senha,
          tipo: "MEDICO",
          especialidade: especialidadeSelecionada,
          valorConsultaParticular: Number(valorConsultaParticular),
        }
        : {
          nome,
          email,
          senha,
          tipo: "PACIENTE",
          idade: Number(idade),
          planoSaude: planoSaude || null,
        };

    try {
      await cadastrarUsuario(corpoDaRequisicao);

      notificar(
          ehMedico
              ? "Médico cadastrado com sucesso. Faça login para continuar."
              : "Cadastro realizado com sucesso. Faça login para continuar.",
          "sucesso"
      );
      definirSucesso(
          ehMedico
              ? "Médico cadastrado com sucesso. Faça login para continuar."
              : "Cadastro realizado com sucesso. Faça login para continuar.",
      );
      limparFormulario();
      aoVoltar();
    } catch (erro) {
      definirErro(
          erro instanceof ErroApi
              ? erro.message
              : "Não foi possível cadastrar. Tente novamente.",
      );
    } finally {
      definirSalvando(false);
    }
  }

  return (
      <PainelAuth
          boasVindas="Bem-vindo de volta"
          textoApoio="Já tem conta? Entre para continuar de onde parou."
          rotuloAcao="Entrar"
          aoAcao={aoVoltar}
          titulo="Crie sua conta"
          subtitulo="Cadastre seus dados"
      >
        {erro && (
            <p className="auth__alerta auth__alerta--erro" role="alert">
              {erro}
            </p>
        )}
        {sucesso && (
            <p className="auth__alerta auth__alerta--sucesso" role="status">
              {sucesso}
            </p>
        )}

        <form onSubmit={aoEnviarCadastro} noValidate>
          <div className="auth__tipos" role="group" aria-label="Tipo de cadastro">
            <button
                type="button"
                className="auth__tipo"
                aria-pressed={!ehMedico}
                onClick={() => definirTipoDeCadastro("PACIENTE")}
            >
              Sou paciente
            </button>
            <button
                type="button"
                className="auth__tipo"
                aria-pressed={ehMedico}
                onClick={() => definirTipoDeCadastro("MEDICO")}
            >
              Sou médico
            </button>
          </div>

          <CampoAuth id="nome" rotulo="Nome" icone="pessoa">
            <input
                id="nome"
                className="auth-entrada"
                placeholder="Seu nome completo"
                value={nome}
                onChange={(evento) => definirNome(evento.target.value)}
            />
          </CampoAuth>

          <CampoAuth id="email" rotulo="E-mail" icone="email">
            <input
                id="email"
                type="email"
                className="auth-entrada"
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(evento) => definirEmail(evento.target.value)}
            />
          </CampoAuth>

          <CampoAuth id="senha" rotulo="Senha" icone="senha">
            <input
                id="senha"
                type="password"
                className="auth-entrada"
                placeholder="Crie uma senha"
                value={senha}
                onChange={(evento) => definirSenha(evento.target.value)}
            />
          </CampoAuth>

          {ehMedico ? (
              <div className="auth__linha">
                <CampoAuth id="especialidade" rotulo="Especialidade" icone="especialidade">
                  <select
                      id="especialidade"
                      className="auth-entrada"
                      value={especialidadeSelecionada}
                      onChange={(evento) => definirEspecialidade(evento.target.value)}
                  >
                    {especialidades.length === 0 && (
                        <option value="">Nenhuma disponível</option>
                    )}
                    {especialidades.map((especialidade) => (
                        <option key={especialidade} value={especialidade}>
                          {especialidade}
                        </option>
                    ))}
                  </select>
                </CampoAuth>

                <CampoAuth id="valor" rotulo="Valor da consulta" icone="valor">
                  <input
                      id="valor"
                      type="number"
                      step="0.01"
                      min="0"
                      className="auth-entrada"
                      placeholder="0,00"
                      value={valorConsultaParticular}
                      onChange={(evento) =>
                          definirValorConsultaParticular(evento.target.value)
                      }
                  />
                </CampoAuth>
              </div>
          ) : (
              <div className="auth__linha">
                <CampoAuth id="idade" rotulo="Idade" icone="idade">
                  <input
                      id="idade"
                      type="number"
                      min="1"
                      className="auth-entrada"
                      placeholder="Sua idade"
                      value={idade}
                      onChange={(evento) => definirIdade(evento.target.value)}
                  />
                </CampoAuth>

                <CampoAuth id="plano" rotulo="Plano de saúde" icone="plano">
                  <select
                      id="plano"
                      className="auth-entrada"
                      value={planoSaude}
                      onChange={(evento) => definirPlanoSaude(evento.target.value)}
                  >
                    <option value="">Sem plano</option>
                    {planosDeSaude.map((planoDeSaude) => (
                        <option key={planoDeSaude} value={planoDeSaude}>
                          {planoDeSaude}
                        </option>
                    ))}
                  </select>
                </CampoAuth>
              </div>
          )}

          <div className="auth__acoes">
            <button type="submit" className="auth__botao" disabled={salvando}>
              {salvando ? "Cadastrando..." : "Cadastrar"}
            </button>
            <button
                type="button"
                className="auth__botao auth__botao--texto"
                onClick={limparFormulario}
            >
              Limpar
            </button>
          </div>
        </form>
      </PainelAuth>
  );
}