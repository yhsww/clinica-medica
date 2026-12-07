import { useState } from "react";
import type { Usuario } from "../types";
import Topo from "../components/topo";
import AdminConsultas from "./admin/AdminConsultas";
import AdminListaDeEspera from "./admin/AdminListaDeEspera";
import AdminContas from "./admin/AdminContas";
import AdminMedicos from "./admin/AdminMedicos";
import AdminPacientes from "./admin/AdminPacientes";
import AdminRelatorios from "./admin/AdminRelatorios";

type PropriedadesTelaAdmin = {
    usuario: Usuario;
    aoSair: () => void;
    atalhos: { rotulo: string; aoClicar: () => void }[];
    aoClicarUsuario?: () => void;
};

type Aba =
    | "medicos"
    | "pacientes"
    | "espera"
    | "consultas"
    | "contas"
    | "relatorios";

const ABAS: { id: Aba; rotulo: string }[] = [
    { id: "medicos", rotulo: "Médicos" },
    { id: "pacientes", rotulo: "Pacientes" },
    { id: "espera", rotulo: "Lista de espera" },
    { id: "consultas", rotulo: "Consultas" },
    { id: "contas", rotulo: "Contas" },
    { id: "relatorios", rotulo: "Relatórios" },
];

export default function TelaAdmin({ usuario, aoSair, atalhos, aoClicarUsuario }: PropriedadesTelaAdmin) {
    const [abaAtiva, definirAbaAtiva] = useState<Aba>("medicos");
    const [contadorAlteracoesConsultas, definirContadorAlteracoesConsultas] =
        useState(0);

    return (
        <>
            <Topo
                usuario={usuario}
                aoSair={aoSair}
                atalhos={atalhos}
                aoClicarUsuario={aoClicarUsuario}
            />

            <main className="pagina">
                <h1>Painel da administração</h1>

                <div className="abas" role="tablist" aria-label="Áreas da administração">
                    {ABAS.map((aba) => (
                        <button
                            key={aba.id}
                            type="button"
                            role="tab"
                            aria-selected={abaAtiva === aba.id}
                            className={`aba${abaAtiva === aba.id ? " aba--ativa" : ""}`}
                            onClick={() => definirAbaAtiva(aba.id)}
                        >
                            {aba.rotulo}
                        </button>
                    ))}
                </div>

                <section className="bloco" role="tabpanel">
                    {abaAtiva === "medicos" && <AdminMedicos />}
                    {abaAtiva === "pacientes" && <AdminPacientes />}
                    {abaAtiva === "espera" && <AdminListaDeEspera />}
                    {abaAtiva === "consultas" && (
                        <AdminConsultas
                            aoAlterar={() =>
                                definirContadorAlteracoesConsultas((valorAtual) => valorAtual + 1)
                            }
                        />
                    )}
                    {abaAtiva === "contas" && (
                        <AdminContas
                            contadorAlteracoesConsultas={contadorAlteracoesConsultas}
                        />
                    )}
                    {abaAtiva === "relatorios" && <AdminRelatorios />}
                </section>
            </main>
        </>
    );
}