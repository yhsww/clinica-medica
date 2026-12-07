type CampoConfig = {
  rotulo: string;
  tipo?: "text" | "email" | "number" | "select";
  valor: string | number;
  opcoes?: string[];
  aoMudar: (valor: string | number) => void;
  obrigatorio?: boolean;
  placeholder?: string;
};

type Props = {
  campos: CampoConfig[];
  aoSalvar: () => Promise<void>;
  salvando: boolean;
  mensagem: { texto: string; tipo: "sucesso" | "erro" } | null;
};

export default function FormularioPerfil({
  campos,
  aoSalvar,
  salvando,
  mensagem,
}: Props) {
  return (
    <>
      {mensagem && (
        <p
          className={`auth__alerta auth__alerta--${mensagem.tipo}`}
          role="alert"
        >
          {mensagem.texto}
        </p>
      )}

      <form onSubmit={aoSalvar} className="formulario-perfil" noValidate>
        {campos.map((campo, i) => (
          <div key={i} style={{ marginBottom: 16 }}>
            <label className="rotulo">{campo.rotulo}</label>
            {campo.tipo === "select" ? (
              <select
                className="campo campo--bloco"
                value={String(campo.valor)}
                onChange={(e) => campo.aoMudar(e.target.value)}
                required={!!campo.obrigatorio}
              >
                <option value="">Selecione</option>
                {campo.opcoes?.map((opcao) => (
                  <option key={opcao} value={opcao}>
                    {opcao}
                  </option>
                ))}
              </select>
            ) : (
              <input
                className="campo campo--bloco"
                type={campo.tipo ?? "text"}
                value={String(campo.valor)}
                onChange={(e) => campo.aoMudar(e.target.value)}
                placeholder={campo.placeholder}
                required={!!campo.obrigatorio}
              />
            )}
          </div>
        ))}

        <div className="acoes" style={{ marginTop: 20 }}>
          <button
            type="submit"
            className="botao botao-pequeno"
            disabled={salvando}
          >
            {salvando ? "Salvando..." : "Salvar alterações"}
          </button>
        </div>
      </form>
    </>
  );
}
