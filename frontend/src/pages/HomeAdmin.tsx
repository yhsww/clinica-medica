import { useState } from "react";
import type { Usuario } from "../types";
import AdminConsultas from "./admin/AdminConsultas";
import AdminListaDeEspera from "./admin/AdminListaDeEspera";
import AdminContas from "./admin/AdminContas";
import AdminMedicos from "./admin/AdminMedicos";
import AdminPacientes from "./admin/AdminPacientes";
import AdminRelatorios from "./admin/AdminRelatorios";

type PropriedadesTelaAdmin = {
  usuario: Usuario;
  aoSair: () => void;
};

export default function TelaAdmin({ usuario, aoSair }: PropriedadesTelaAdmin) {
  const [contadorAlteracoesConsultas, definirContadorAlteracoesConsultas] =
    useState(0);

  return (
    <main className="pagina">
      <h1>Home - Admin</h1>
      <p>
        Bem-vindo, <strong>{usuario.nome}</strong> ({usuario.papel})
      </p>
      <button onClick={aoSair} className="botao botao--abaixo">
        Sair
      </button>

      <AdminMedicos />
      <AdminPacientes />
      <AdminListaDeEspera />
      <AdminConsultas
        aoAlterar={() =>
          definirContadorAlteracoesConsultas((valorAtual) => valorAtual + 1)
        }
      />
      <AdminContas contadorAlteracoesConsultas={contadorAlteracoesConsultas} />
      <AdminRelatorios />
    </main>
  );
}
