import { useEffect, useState } from "react";
import {
  atualizarMeusDadosPaciente,
  obterMeusDadosPaciente,
  listarPlanos,
  type PacienteMeDTO,
} from "../api";
import Topo from "../components/topo";
import FormularioPerfil from "../components/FormularioPerfil";

type PropriedadesTelaMeusDadosPaciente = {
  usuario: { papel: string };
  aoSair: () => void;
  atalhos: { rotulo: string; aoClicar: () => void }[];
  aoClicarUsuario?: () => void;
};

export default function TelaMeusDadosPaciente({
  usuario,
  aoSair,
  atalhos,
  aoClicarUsuario,
}: PropriedadesTelaMeusDadosPaciente) {
  const [dados, definirDados] = useState<PacienteMeDTO | null>(null);
  const [salvando, definirSalvando] = useState(false);
  const [mensagem, definirMensagem] = useState<{
    texto: string;
    tipo: "sucesso" | "erro";
  } | null>(null);
  const [planos, definirPlanos] = useState<string[]>([]);

  useEffect(() => {
    obterMeusDadosPaciente()
      .then(definirDados)
      .catch(() =>
        definirMensagem({ texto: "Erro ao carregar seus dados.", tipo: "erro" })
      );
    listarPlanos()
      .then(definirPlanos)
      .catch(() => definirPlanos([]));
  }, []);

  async function aoSalvar() {
    if (!dados) return;
    definirSalvando(true);
    try {
      const atualizados = await atualizarMeusDadosPaciente({
        nome: dados.nome as string,
        email: dados.email as string,
        idade: dados.idade ?? 0,
        planoSaude: dados.planoSaude,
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
      rotulo: "Idade",
      tipo: "number" as const,
      valor: dados.idade ?? 0,
      aoMudar: (v: string | number) =>
        definirDados({ ...dados, idade: Number(v) || 0 }),
      obrigatorio: true,
    },
    {
      rotulo: "Plano de saúde",
      tipo: "select" as const,
      valor: dados.planoSaude ?? "",
      opcoes: planos,
      aoMudar: (v: string | number) =>
        definirDados({ ...dados, planoSaude: String(v) || null }),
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
