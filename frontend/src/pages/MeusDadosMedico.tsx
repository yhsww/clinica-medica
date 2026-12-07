import { useEffect, useState } from "react";
import {
  atualizarMeusDadosMedico,
  obterMeusDadosMedico,
  type MedicoMeDTO,
} from "../api";
import { useOpcoesApi } from "../hooks/useOpcoesApi";
import Topo from "../components/topo";
import FormularioPerfil from "../components/FormularioPerfil";

type PropriedadesTelaMeusDadosMedico = {
  usuario: { papel: string };
  aoSair: () => void;
  atalhos: { rotulo: string; aoClicar: () => void }[];
  aoClicarUsuario?: () => void;
};

export default function TelaMeusDadosMedico({
  usuario,
  aoSair,
  atalhos,
  aoClicarUsuario,
}: PropriedadesTelaMeusDadosMedico) {
  const [dados, definirDados] = useState<MedicoMeDTO | null>(null);
  const [salvando, definirSalvando] = useState(false);
  const [mensagem, definirMensagem] = useState<{
    texto: string;
    tipo: "sucesso" | "erro";
  } | null>(null);

  useEffect(() => {
    obterMeusDadosMedico()
      .then(definirDados)
      .catch(() =>
        definirMensagem({ texto: "Erro ao carregar seus dados.", tipo: "erro" })
      );
  }, []);

  const especialidades = useOpcoesApi("/especialidades");

  async function aoSalvar() {
    if (!dados) return;
    definirSalvando(true);
    try {
      const atualizados = await atualizarMeusDadosMedico({
        nome: dados.nome as string,
        email: dados.email as string,
        especialidade: dados.especialidade as string,
        valorConsultaParticular: dados.valorConsultaParticular ?? 0,
        planosAceitos: dados.planosAceitos as string[],
      });
      definirDados(atualizados);
      definirMensagem({ texto: "Dados atualizados com sucesso.", tipo: "sucesso" });
    } catch {
      definirMensagem({ texto: "Erro ao atualizar seus dados.", tipo: "erro" });
    } finally {
      definirSalvando(false);
    }
  }

  if (!dados) {
    return (
      <>
        <Topo
          usuario={usuario as never}
          aoSair={aoSair}
          atalhos={atalhos}
          aoClicarUsuario={aoClicarUsuario}
        />
        <main className="pagina">
          <h1>Meus dados</h1>
          <p>Carregando...</p>
        </main>
      </>
    );
  }

  const campos = [
    {
      rotulo: "Nome",
      tipo: "text" as const,
      valor: dados.nome,
      aoMudar: (v: string) =>
        definirDados({ ...dados, nome: v }),
      obrigatorio: true,
    },
    {
      rotulo: "E-mail",
      tipo: "email" as const,
      valor: dados.email,
      aoMudar: (v: string) =>
        definirDados({ ...dados, email: v }),
      obrigatorio: true,
    },
    {
      rotulo: "Especialidade",
      tipo: "select" as const,
      valor: dados.especialidade ?? "",
      opcoes: especialidades,
      aoMudar: (v: string) =>
        definirDados({ ...dados, especialidade: v }),
      obrigatorio: true,
    },
    {
      rotulo: "Valor da consulta particular (R$)",
      tipo: "number" as const,
      valor: dados.valorConsultaParticular ?? 0,
      aoMudar: (v: string | number) =>
        definirDados({
          ...dados,
          valorConsultaParticular: Number(v) || 0,
        }),
      obrigatorio: true,
    },
    {
      rotulo: "Planos aceitos (separados por vírgula)",
      tipo: "text" as const,
      valor: dados.planosAceitos.join(", "),
      aoMudar: (v: string) =>
        definirDados({
          ...dados,
          planosAceitos: v
            .split(",")
            .map((p) => p.trim())
            .filter(Boolean),
        }),
    },
  ];

  return (
    <>
      <Topo
        usuario={usuario as never}
        aoSair={aoSair}
        atalhos={atalhos}
        aoClicarUsuario={aoClicarUsuario}
      />
      <main className="pagina">
        <FormularioPerfil
          campos={campos}
          aoSalvar={aoSalvar}
          salvando={salvando}
          mensagem={mensagem}
        />
      </main>
    </>
  );
}
