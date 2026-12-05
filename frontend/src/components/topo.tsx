import type { Usuario } from "../types";

type PropriedadesTopo = {
    usuario: Usuario;
    aoSair: () => void;
};

const ROTULO_PAPEL: Record<Usuario["papel"], string> = {
    paciente: "Paciente",
    medico: "Médico",
    admin: "Administrador",
};

function LogoX() {
    return (
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <path
                d="M4 4h6l6 7 6-7h6L19 16l9 12h-6l-6-8-6 8H4l9-12z"
                fill="#170A4A"
            />
        </svg>
    );
}

export default function Topo({ usuario, aoSair }: PropriedadesTopo) {
    return (
        <header className="topo">
            <div className="topo__marca">
                <LogoX />
                <span>
          Clínica -Saúde
          <br />
          KYJ
        </span>
            </div>

            <div className="topo__usuario">
        <span>
          <strong>{usuario.nome}</strong>
          <small>{ROTULO_PAPEL[usuario.papel]}</small>
        </span>
                <button type="button" className="botao botao--contorno" onClick={aoSair}>
                    Sair
                </button>
            </div>
        </header>
    );
}