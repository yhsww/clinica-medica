import type { ReactNode } from "react";
import "./PainelAuth.css";

type PropriedadesPainelAuth = {
    boasVindas: string;
    textoApoio: string;
    rotuloAcao: string;
    aoAcao: () => void;
    titulo: string;
    subtitulo: string;
    children: ReactNode;
};

function LogoX() {
    return (
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <path
                d="M4 4h6l6 7 6-7h6L19 16l9 12h-6l-6-8-6 8H4l9-12z"
                fill="#FFD000"
            />
        </svg>
    );
}

export default function PainelAuth({
                                       boasVindas,
                                       textoApoio,
                                       rotuloAcao,
                                       aoAcao,
                                       titulo,
                                       subtitulo,
                                       children,
                                   }: PropriedadesPainelAuth) {
    return (
        <main className="auth">
            <div className="auth__cartao">
                <aside className="auth__lateral">
                    <div className="auth__marca">
                        <LogoX />
                        <span>
              Clínica -Saúde
              <br />
              KYJ
            </span>
                    </div>
                    <h2>{boasVindas}</h2>
                    <p>{textoApoio}</p>
                    <button type="button" className="auth__acao" onClick={aoAcao}>
                        {rotuloAcao}
                    </button>
                </aside>

                <section className="auth__formulario">
                    <h1>{titulo}</h1>
                    <p className="auth__subtitulo">{subtitulo}</p>
                    {children}
                </section>
            </div>
        </main>
    );
}