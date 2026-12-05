import { useState } from "react";
import type { FormEvent } from "react";
import { ErroApi, cadastrarUsuario } from "../api";
import type { CadastroRequest } from "../api";
import { useOpcoesApi } from "../hooks/useOpcoesApi";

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

      definirSucesso(
        ehMedico
          ? "Médico cadastrado com sucesso. Faça login para continuar."
          : "Cadastro realizado com sucesso. Faça login para continuar.",
      );
      limparFormulario();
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
    <main className="pagina">
      <h1>Cadastrar-se</h1>

      <button type="button" className="botao" onClick={aoVoltar}>
        Voltar para login
      </button>

      {erro && (
        <p className="alerta alerta--erro">{erro}</p>
      )}
      {sucesso && (
        <p className="alerta alerta--sucesso">{sucesso}</p>
      )}

      <form
        onSubmit={aoEnviarCadastro}
        noValidate
        className="formulario formulario--estreito"
      >
        <label htmlFor="tipo" className="rotulo">
          Tipo de cadastro
        </label>
        <select
          id="tipo"
          className="campo campo--bloco"
          value={tipoDeCadastro}
          onChange={(evento) =>
            definirTipoDeCadastro(evento.target.value as TipoDeCadastro)
          }
        >
          <option value="PACIENTE">Paciente</option>
          <option value="MEDICO">Médico</option>
        </select>

        <label htmlFor="nome" className="rotulo">
          Nome
        </label>
        <input
          id="nome"
          className="campo campo--bloco"
          value={nome}
          onChange={(evento) => definirNome(evento.target.value)}
        />

        <label htmlFor="email" className="rotulo">
          E-mail
        </label>
        <input
          id="email"
          type="email"
          className="campo campo--bloco"
          value={email}
          onChange={(evento) => definirEmail(evento.target.value)}
        />

        <label htmlFor="senha" className="rotulo">
          Senha
        </label>
        <input
          id="senha"
          type="password"
          className="campo campo--bloco"
          value={senha}
          onChange={(evento) => definirSenha(evento.target.value)}
        />

        {ehMedico ? (
          <>
            <label htmlFor="especialidade" className="rotulo">
              Especialidade
            </label>
            <select
              id="especialidade"
              className="campo campo--bloco"
              value={especialidadeSelecionada}
              onChange={(evento) => definirEspecialidade(evento.target.value)}
            >
              {especialidades.map((especialidade) => (
                <option key={especialidade} value={especialidade}>
                  {especialidade}
                </option>
              ))}
            </select>

            <label htmlFor="valor" className="rotulo">
              Valor da consulta
            </label>
            <input
              id="valor"
              type="number"
              step="0.01"
              min="0"
              className="campo campo--bloco"
              placeholder="Valor da consulta"
              value={valorConsultaParticular}
              onChange={(evento) =>
                definirValorConsultaParticular(evento.target.value)
              }
            />
          </>
        ) : (
          <>
            <label htmlFor="idade" className="rotulo">
              Idade
            </label>
            <input
              id="idade"
              type="number"
              min="1"
              className="campo campo--bloco"
              placeholder="Idade"
              value={idade}
              onChange={(evento) => definirIdade(evento.target.value)}
            />

            <label htmlFor="plano" className="rotulo">
              Plano de saúde
            </label>
            <select
              id="plano"
              className="campo campo--bloco"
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
          </>
        )}

        <div className="acoes">
          <button type="submit" className="botao botao--bloco" disabled={salvando}>
            {salvando ? "Cadastrando..." : "Cadastrar-se"}
          </button>
          <button
            type="button"
            className="botao botao--bloco"
            onClick={limparFormulario}
          >
            Limpar
          </button>
        </div>
      </form>
    </main>
  );
}
