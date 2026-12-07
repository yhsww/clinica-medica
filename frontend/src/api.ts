import type { Usuario } from "./types";

export interface AvaliacaoDTO {
  id: number;
  consultaId: number;
  medicoId: number | null;
  medicoNome: string | null;
  pacienteNome: string | null;
  estrelas: number;
  comentario?: string;
  dataHora?: string;
}

export interface ContaDTO {
  id: number;
  consultaId: number;
  pacienteId: number;
  pacienteNome: string;
  valor: number;
  paga: boolean;
  situacao?: string;
}

export interface ConsultaDTO {
  id: number;
  medicoId: number | null;
  medicoNome: string | null;
  pacienteId: number | null;
  pacienteNome: string | null;
  dataHora: string;
  estado: string;
  valorCobrado: number | null;
}

export interface MedicoResumo {
  id: number;
  nome: string;
  email: string;
  especialidade?: string | null;
  valorConsultaParticular?: number | null;
}

export interface PacienteResumo {
  id: number;
  nome: string;
  email: string;
}

export interface Opcao {
  value: string;
  label: string;
}

export interface LoginDTO {
  id: number;
  nome: string;
  email: string;
  papel: string;
  token: string;
}

export interface CadastroPacienteRequest {
  nome: string;
  email: string;
  senha: string;
  tipo: "PACIENTE";
  idade: number;
  planoSaude: string | null;
}

export interface CadastroMedicoRequest {
  nome: string;
  email: string;
  senha: string;
  tipo: "MEDICO";
  especialidade: string;
  valorConsultaParticular: number;
}

export type CadastroRequest = CadastroPacienteRequest | CadastroMedicoRequest;

export interface ListaEsperaDTO {
  id: number;
  medicoId: number | null;
  medicoNome: string | null;
  pacienteId: number | null;
  pacienteNome: string | null;
  dataHora: string;
  posicao: number | null;
}

export interface ConsultasPorMedicoDTO {
  medicoId: number;
  medicoNome: string;
  quantidade: number;
}

export interface EstatisticasDTO {
  medicoMaisBemAvaliado: string | null;
  mediaMedicoMaisBemAvaliado: number | null;
  especialidadeMaisProcurada: string | null;
  totalConsultasRealizadas: number;
  mediaGeralAvaliacoes: number;
  consultasRealizadasPorMedico: ConsultasPorMedicoDTO[];
}

export class ErroApi extends Error {
  readonly status: number;

  constructor(mensagem: string, status: number) {
    super(mensagem);
    this.name = "ErroApi";
    this.status = status;
  }
}

export const URL_BASE_API = "http://localhost:8080/api";

const CHAVE_USUARIO = "user";
const CHAVE_TOKEN_ACESSO = "token";
export const EVENTO_AUTENTICACAO_EXPIRADA = "autenticacao-expirada";

export function salvarAutenticacao(usuario: Usuario, token: string) {
  localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
  localStorage.setItem(CHAVE_TOKEN_ACESSO, token);
}

export function limparAutenticacao() {
  localStorage.removeItem(CHAVE_USUARIO);
  localStorage.removeItem(CHAVE_TOKEN_ACESSO);
}

export function carregarAutenticacao(): {
  usuario: Usuario;
  token: string;
} | null {
  const usuarioArmazenado = localStorage.getItem(CHAVE_USUARIO);
  const token = localStorage.getItem(CHAVE_TOKEN_ACESSO);

  if (!usuarioArmazenado || !token) {
    limparAutenticacao();
    return null;
  }

  try {
    const dadosUsuario = JSON.parse(usuarioArmazenado);
    const usuario: Usuario = {
      id: Number(dadosUsuario.id),
      nome: dadosUsuario.nome ?? dadosUsuario.name,
      email: dadosUsuario.email,
      papel: String(
        dadosUsuario.papel ?? dadosUsuario.role ?? "",
      ).toLowerCase() as Usuario["papel"],
    };

    if (!usuario.id || !usuario.nome || !usuario.email || !usuario.papel) {
      limparAutenticacao();
      return null;
    }

    return { usuario, token };
  } catch {
    limparAutenticacao();
    return null;
  }
}

export async function requisicaoApi(
  caminho: string,
  opcoes: RequestInit = {},
  autenticado = true,
): Promise<Response> {
  const cabecalhos = new Headers(opcoes.headers);

  if (autenticado) {
    const token = localStorage.getItem(CHAVE_TOKEN_ACESSO);
    if (token) {
      cabecalhos.set("Authorization", `Bearer ${token}`);
    }
  }
  if (opcoes.body != null && !cabecalhos.has("Content-Type")) {
    cabecalhos.set("Content-Type", "application/json");
  }

  const resposta = await fetch(`${URL_BASE_API}${caminho}`, {
    ...opcoes,
    headers: cabecalhos,
  });

  if (resposta.status === 401) {
    limparAutenticacao();
    window.dispatchEvent(new Event(EVENTO_AUTENTICACAO_EXPIRADA));
  }

  return resposta;
}

export async function obtterAvaliacaoRaw(
  consultaId: number,
): Promise<AvaliacaoDTO> {
  const res = await requisicaoApi(`/avaliacoes/consulta/${consultaId}`);
  if (!res.ok) throw new Error("Erro ao obter avaliação");
  return res.json() as unknown as AvaliacaoDTO;
}

export async function obtterAvaliacoesMedico(
  medicoId: number,
): Promise<AvaliacaoDTO[]> {
  const res = await requisicaoApi(`/avaliacoes/medico/${medicoId}`);
  if (!res.ok) throw new Error("Erro ao obter avaliações");
  const data = await res.json();
  return data as unknown as AvaliacaoDTO[];
}

export async function listarContasMinhas(): Promise<ContaDTO[]> {
  const resposta = await requisicaoApi("/contas/minhas");
  if (!resposta.ok) throw new Error("Erro ao carregar contas.");
  const data = await resposta.json();
  return (data as unknown as ContaDTO[]) ?? [];
}

export async function pagarConta(contId: number): Promise<ContaDTO> {
  const res = await requisicaoApi(`/contas/${contId}/pagar`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Erro ao pagar conta");
  const data = await res.json();
  return data as unknown as ContaDTO;
}

export async function acaoConsulta(
  consultaId: number,
  acao: "realizar" | "cancelar",
): Promise<ConsultaDTO> {
  const res = await requisicaoApi(`/consultas/${consultaId}/${acao}`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Erro ao ação consulta");
  const data = await res.json();
  return data as unknown as ConsultaDTO;
}

export function obterMensagemDeErro(
  resposta: Response,
  mensagemPadrao = "Não foi possível concluir a operação.",
): Promise<string> {
  return (async () => {
    try {
      const corpoDaResposta = await resposta.json();
      if (
        Array.isArray(corpoDaResposta.campos) &&
        corpoDaResposta.campos.length > 0
      ) {
        return corpoDaResposta.campos
          .map((erroDeCampo: { mensagem: string }) => erroDeCampo.mensagem)
          .join(" ");
      }
      return corpoDaResposta.mensagem ?? mensagemPadrao;
    } catch {
      return mensagemPadrao;
    }
  })();
}

async function validarResposta(
  resposta: Response,
  mensagemPadrao: string,
): Promise<void> {
  if (!resposta.ok) {
    throw new ErroApi(
      await obterMensagemDeErro(resposta, mensagemPadrao),
      resposta.status,
    );
  }
}

export async function login(email: string, senha: string): Promise<LoginDTO> {
  const resposta = await requisicaoApi("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  }, false);
  await validarResposta(resposta, "E-mail ou senha incorretos.");
  return (await resposta.json()) as LoginDTO;
}

export async function cadastrarUsuario(
  dados: CadastroRequest,
): Promise<LoginDTO> {
  const resposta = await requisicaoApi("/auth/cadastrar", {
    method: "POST",
    body: JSON.stringify(dados),
  }, false);
  await validarResposta(resposta, "Não foi possível realizar o cadastro.");
  try {
    const dadosCadastro = await resposta.json();
    return dadosCadastro as LoginDTO;
  } catch {
    throw new ErroApi(
        "Não foi possível processar a resposta do cadastro.",
        resposta.status,
    );
  }
}

export async function listarConsultasRealizadas(): Promise<ConsultaDTO[]> {
  const resposta = await requisicaoApi("/consultas/realizadas");
  await validarResposta(resposta, "Erro ao carregar consultas realizadas.");
  return (await resposta.json()) as ConsultaDTO[];
}

export async function listarConsultasMinhas(): Promise<ConsultaDTO[]> {
  const resposta = await requisicaoApi("/consultas/minhas");
  await validarResposta(resposta, "Erro ao carregar consultas.");
  return (await resposta.json()) as ConsultaDTO[];
}

export async function obterAvaliacaoDaConsulta(
  consultaId: number,
): Promise<AvaliacaoDTO | null> {
  const resposta = await requisicaoApi(`/avaliacoes/consulta/${consultaId}`);
  if (resposta.status === 404) {
    return null;
  }
  await validarResposta(resposta, "Erro ao obter avaliação.");
  return (await resposta.json()) as AvaliacaoDTO;
}

export async function listarListaEspera(
  medicoId: number,
  data: string,
): Promise<ListaEsperaDTO[]> {
  const resposta = await requisicaoApi(
    `/lista-espera?medicoId=${medicoId}&data=${encodeURIComponent(data)}`,
  );
  await validarResposta(resposta, "Erro ao carregar a lista de espera.");
  return (await resposta.json()) as ListaEsperaDTO[];
}

export async function obterEstatisticas(): Promise<EstatisticasDTO> {
  const resposta = await requisicaoApi("/estatisticas");
  await validarResposta(resposta, "Erro ao carregar estatísticas.");
  return (await resposta.json()) as EstatisticasDTO;
}

export async function submeterAvaliacao(
  consultaId: number,
  estrelas: number,
  comentario?: string,
): Promise<Response> {
  return requisicaoApi("/avaliacoes", {
    method: "POST",
    body: JSON.stringify({ consultaId, estrelas, comentario }),
  });
}

export interface NotificacaoDto {
  id: number;
  mensagem: string;
  dataHora: string;
  lida: boolean;
}

export async function listarNotificacoes(
  apenasNaoLidas = false
): Promise<NotificacaoDto[]> {
  const resposta = await requisicaoApi(
    `/notificacoes?apenasNaoLidas=${apenasNaoLidas}`
  );
  await validarResposta(resposta, "Erro ao carregar notificações.");
  const data = await resposta.json();
  return (data as unknown as NotificacaoDto[]) ?? [];
}

export async function marcarNotificacaoComoLida(id: number): Promise<void> {
  const resposta = await requisicaoApi(`/notificacoes/${id}/lida`, {
    method: "POST",
  });
  await validarResposta(resposta, "Erro ao marcar notificação como lida.");
}

export interface MedicoBuscaDTO {
  id: number;
  nome: string;
  email: string;
  especialidade: string | null;
  valorConsultaParticular: number | null;
  planosAceitos: string[];
  mediaEstrelas: number;
  avaliacoesRecentes: AvaliacaoDTO[];
}

export async function buscarMedicos(
  nome?: string,
  especialidade?: string
): Promise<MedicoBuscaDTO[]> {
  const params = new URLSearchParams();
  if (nome) params.set("nome", nome);
  if (especialidade) params.set("especialidade", especialidade);
  const query = params.toString() ? `?${params.toString()}` : "";
  const resposta = await requisicaoApi(`/medicos${query}`);
  await validarResposta(resposta, "Erro ao buscar médicos.");
  const data = await resposta.json();
  return (data as unknown as MedicoBuscaDTO[]) ?? [];
}

export interface ProntuarioDTO {
  id: number;
  consultaId: number;
  data: string;
  medicoNome: string | null;
  especialidade: string | null;
  sintomas: string;
  diagnostico: string;
  tratamento: string | null;
  medicamentos: string | null;
  exames: string | null;
  observacoes: string | null;
  valorConsulta: number | null;
}

export interface ProntuarioRequest {
  consultaId: number;
  sintomas: string;
  diagnostico: string;
  tratamento: string;
  medicamentos: string;
  exames: string;
  observacoes: string;
}

export async function registrarProntuario(
  dados: ProntuarioRequest
): Promise<ProntuarioDTO> {
  const resposta = await requisicaoApi("/prontuarios", {
    method: "POST",
    body: JSON.stringify(dados),
  });
  await validarResposta(resposta, "Erro ao registrar prontuário.");
  return (await resposta.json()) as ProntuarioDTO;
}

export async function buscarProntuarioPorConsulta(
  consultaId: number
): Promise<ProntuarioDTO> {
  const resposta = await requisicaoApi(
    `/prontuarios/consulta/${consultaId}`
  );
  await validarResposta(resposta, "Erro ao buscar prontuário.");
  return (await resposta.json()) as ProntuarioDTO;
}

export async function buscarMeusProntuarios(): Promise<ProntuarioDTO[]> {
  const resposta = await requisicaoApi("/prontuarios/meu");
  await validarResposta(resposta, "Erro carregar prontuários.");
  const data = await resposta.json();
  return (data as unknown as ProntuarioDTO[]) ?? [];
}

export interface PacienteMeDTO {
  id: number;
  nome: string;
  email: string;
  idade: number | null;
  planoSaude: string | null;
}

export async function obterMeusDadosPaciente(): Promise<PacienteMeDTO> {
  const resposta = await requisicaoApi("/pacientes/me");
  await validarResposta(resposta, "Erro ao carregar seus dados.");
  return (await resposta.json()) as PacienteMeDTO;
}

export async function atualizarMeusDadosPaciente(
  dados: { nome: string; email: string; idade: number; planoSaude: string | null }
): Promise<PacienteMeDTO> {
  const resposta = await requisicaoApi("/pacientes/me", {
    method: "PUT",
    body: JSON.stringify(dados),
  });
  await validarResposta(resposta, "Erro ao atualizar seus dados.");
  return (await resposta.json()) as PacienteMeDTO;
}

export interface MedicoMeDTO {
  id: number;
  nome: string;
  email: string;
  especialidade: string | null;
  valorConsultaParticular: number | null;
  planosAceitos: string[];
}

export async function obterMeusDadosMedico(): Promise<MedicoMeDTO> {
  const resposta = await requisicaoApi("/medicos/me");
  await validarResposta(resposta, "Erro ao carregar seus dados.");
  return (await resposta.json()) as MedicoMeDTO;
}

export async function atualizarMeusDadosMedico(
  dados: {
    nome: string;
    email: string;
    especialidade: string;
    valorConsultaParticular: number;
    planosAceitos: string[];
  }
): Promise<MedicoMeDTO> {
  const resposta = await requisicaoApi("/medicos/me", {
    method: "PUT",
    body: JSON.stringify(dados),
  });
  await validarResposta(resposta, "Erro ao atualizar seus dados.");
  return (await resposta.json()) as MedicoMeDTO;
}

export async function listarMinhaListaEspera(): Promise<ListaEsperaDTO[]> {
  const resposta = await requisicaoApi("/lista-espera/minha");
  await validarResposta(resposta, "Erro ao carregar sua lista de espera.");
  const data = await resposta.json();
  return (data as unknown as ListaEsperaDTO[]) ?? [];
}

export async function listarPlanos(): Promise<string[]> {
  const resposta = await requisicaoApi("/planos");
  await validarResposta(resposta, "Erro ao carregar planos.");
  const data = await resposta.json();
  return (data as unknown as string[]) ?? [];
}

export async function listarEspecialidades(): Promise<string[]> {
  const resposta = await requisicaoApi("/especialidades");
  await validarResposta(resposta, "Erro ao carregar especialidades.");
  const data = await resposta.json();
  return (data as unknown as string[]) ?? [];
}
