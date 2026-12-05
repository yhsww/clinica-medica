import type { ReactNode } from "react";

type Icone =
    | "pessoa"
    | "email"
    | "senha"
    | "idade"
    | "plano"
    | "especialidade"
    | "valor";

type PropriedadesCampoAuth = {
    id: string;
    rotulo: string;
    icone: Icone;
    erro?: string;
    children: ReactNode;
};

const DESENHOS: Record<Icone, ReactNode> = {
    pessoa: (
        <>
            <circle cx="9" cy="6" r="3.2" />
            <path d="M2.5 16c.6-3.3 3.2-5 6.5-5s5.9 1.7 6.5 5" />
        </>
    ),
    email: (
        <>
            <rect x="2" y="3.5" width="14" height="11" rx="2" />
            <path d="M2.5 5l6.5 5 6.5-5" />
        </>
    ),
    senha: (
        <>
            <rect x="3.5" y="8" width="11" height="8" rx="2" />
            <path d="M6 8V6a3 3 0 0 1 6 0v2" />
        </>
    ),
    idade: <path d="M6.5 3l-1 12M12.5 3l-1 12M3 7h12M3 11h12" />,
    plano: <path d="M9 2l6 2.2v4.6c0 3.4-2.5 5.9-6 7.2-3.5-1.3-6-3.8-6-7.2V4.2z" />,
    especialidade: <path d="M7 2.5h4V7h4.5v4H11v4.5H7V11H2.5V7H7z" />,
    valor: (
        <>
            <circle cx="9" cy="9" r="6.5" />
            <path d="M9 5v8M11 7.2c-.4-.7-1.1-1-2-1-1.1 0-2 .5-2 1.4 0 1.9 4 1 4 2.900 0 .9-.9 1.500-2 1.500-.9 0-1.700-.4-2-1" />
        </>
    ),
};

export default function CampoAuth({
                                      id,
                                      rotulo,
                                      icone,
                                      erro,
                                      children,
                                  }: PropriedadesCampoAuth) {
    return (
        <div className="auth-campo">
            <label htmlFor={id}>{rotulo}</label>
            <div className="auth-campo__caixa">
        <span className="auth-campo__icone" aria-hidden="true">
          <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
          >
            {DESENHOS[icone]}
          </svg>
        </span>
                {children}
            </div>
            {erro && (
                <span className="auth-campo__erro" id={`${id}-erro`}>
          {erro}
        </span>
            )}
        </div>
    );
}