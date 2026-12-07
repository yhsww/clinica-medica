import { useEffect, useState } from 'react'
import Inicio from './pages/Inicio'
import TelaLogin from './pages/Login'
import TelaAdmin from './pages/HomeAdmin'
import TelaPaciente from './pages/HomePaciente'
import TelaMedico from './pages/HomeMedico'
import TelaCadastrarSe from './pages/CadastrarSe'
import TelaBuscaMedicos from './pages/BuscaMedicos'
import TelaMeusDadosPaciente from './pages/MeusDadosPaciente'
import TelaMeusDadosMedico from './pages/MeusDadosMedico'
import TelaProntuarioPaciente from './pages/ProntuarioPaciente'
import TelaProntuarioMedico from './pages/ProntuarioMedico'
import TelaMinhasNotificacoes from './pages/MinhasNotificacoes'
import TelaMinhasAvaliacoesMedico from './pages/MinhasAvaliacoesMedico'
import Notificacoes from './components/Notificacoes'
import { ProvedorNotificacoes, usarNotificacoes } from './hooks/useNotificacoes'
import type { Usuario } from './types'
import './pages/paginas.css'

type Tela =
  | 'inicio'
  | 'login'
  | 'cadastrar'
  | 'busca-medicos'
  | 'meus-dados-paciente'
  | 'meus-dados-medico'
  | 'prontuario-paciente'
  | 'prontuario-medico'
  | 'minhas-notificacoes'
  | 'minhas-avaliacoes-medico'

type EstadoAutenticacao = {
  autenticado: boolean
  usuario: Usuario | null
}

type Atalho = {
  rotulo: string;
  aoClicar: () => void;
}

const HOME_POR_PAPEL: Record<Usuario['papel'], Tela> = {
  paciente: 'inicio',
  medico: 'inicio',
  admin: 'inicio',
}

function atalhosParaPapel(
  papel: Usuario['papel'],
  irPara: (destino: Tela) => void
): Atalho[] {
  const home = HOME_POR_PAPEL[papel]

  const comuns: Atalho[] = [
    {
      rotulo: 'Início',
      aoClicar: () => irPara(home),
    },
    {
      rotulo: 'Buscar médicos',
      aoClicar: () => irPara('busca-medicos'),
    },
  ]

  if (papel === 'paciente') {
    return [
      ...comuns,
      {
        rotulo: 'Meus dados',
        aoClicar: () => irPara('meus-dados-paciente'),
      },
      {
        rotulo: 'Meus prontuários',
        aoClicar: () => irPara('prontuario-paciente'),
      },
      {
        rotulo: 'Minhas notificações',
        aoClicar: () => irPara('minhas-notificacoes'),
      },
    ]
  }

  if (papel === 'medico') {
    return [
      ...comuns,
      {
        rotulo: 'Meus dados',
        aoClicar: () => irPara('meus-dados-medico'),
      },
      {
        rotulo: 'Meus prontuários',
        aoClicar: () => irPara('prontuario-medico'),
      },
      {
        rotulo: 'Minhas avaliações',
        aoClicar: () => irPara('minhas-avaliacoes-medico'),
      },
    ]
  }

  return comuns
}

function telaDaUrl(): Tela {
  const hash = window.location.hash.replace('#', '')
  return (
    hash === 'login' ||
    hash === 'cadastrar' ||
    hash === 'busca-medicos' ||
    hash === 'meus-dados-paciente' ||
    hash === 'meus-dados-medico' ||
    hash === 'prontuario-paciente' ||
    hash === 'prontuario-medico' ||
    hash === 'minhas-notificacoes' ||
    hash === 'minhas-avaliacoes-medico'
      ? (hash as Tela)
      : 'inicio'
  )
}

function carregarAutenticacao(): EstadoAutenticacao {
  try {
    const dadosBrutos = localStorage.getItem('user')

    if (!dadosBrutos) {
      return { autenticado: false, usuario: null }
    }

    const dados = JSON.parse(dadosBrutos)
    const usuario: Usuario = {
      id: dados.id,
      nome: dados.nome ?? dados.name,
      email: dados.email,
      papel: (dados.papel ?? dados.role) as Usuario['papel'],
    }

    return { autenticado: true, usuario }
  } catch {
    return { autenticado: false, usuario: null }
  }
}

function limparAutenticacao() {
  localStorage.removeItem('user')
}

function App() {
  return (
    <ProvedorNotificacoes>
      <ConteudoApp />
    </ProvedorNotificacoes>
  )
}

function ConteudoApp() {
  const [autenticacao, definirAutenticacao] =
      useState<EstadoAutenticacao>(carregarAutenticacao)
  const [tela, definirTela] = useState<Tela>(telaDaUrl)
  const { carregarNotificacoes, lista, remover } = usarNotificacoes()

  useEffect(() => {
    const aoMudarEndereco = () => definirTela(telaDaUrl())
    window.addEventListener('hashchange', aoMudarEndereco)
    return () => window.removeEventListener('hashchange', aoMudarEndereco)
  }, [])

  useEffect(() => {
    if (autenticacao.usuario?.papel === 'paciente') {
      carregarNotificacoes()
    }
  }, [autenticacao.usuario, carregarNotificacoes])

  useEffect(() => {
    if (autenticacao.usuario?.papel !== 'paciente') {
      return
    }
    const timer = setInterval(carregarNotificacoes, 5000)
    return () => clearInterval(timer)
  }, [autenticacao.usuario, carregarNotificacoes])

  function irPara(destino: Tela) {
    // eslint-disable-next-line react-hooks/immutability
    window.location.hash = destino === 'inicio' ? '' : destino
  }

  function irParaMeusDados() {
    const papel = autenticacao.usuario?.papel
    if (papel === 'paciente') {
      irPara('meus-dados-paciente')
    } else if (papel === 'medico') {
      irPara('meus-dados-medico')
    }
  }

  function aoEntrar(usuario: Usuario, token: string) {
    localStorage.setItem('user', JSON.stringify(usuario))
    localStorage.setItem('token', token)
    definirAutenticacao({ autenticado: true, usuario })
    irPara('inicio')
  }

  function aoSair() {
    limparAutenticacao()
    definirAutenticacao({ autenticado: false, usuario: null })
    irPara('inicio')
  }

  if (autenticacao.autenticado && autenticacao.usuario) {
    const papel = autenticacao.usuario.papel
    const atalhos = atalhosParaPapel(papel, irPara)

    if (tela === 'busca-medicos') {
      return (
        <>
          <TelaBuscaMedicos
            usuario={autenticacao.usuario}
            aoSair={aoSair}
            atalhos={atalhos}
            aoClicarUsuario={irParaMeusDados}
          />
          <Notificacoes lista={lista} remover={remover} />
        </>
      )
    }

    if (papel === 'paciente') {
      if (tela === 'meus-dados-paciente') {
        return (
          <>
            <TelaMeusDadosPaciente
              usuario={autenticacao.usuario}
              aoSair={aoSair}
              atalhos={atalhos}
              aoClicarUsuario={irParaMeusDados}
            />
            <Notificacoes lista={lista} remover={remover} />
          </>
        )
      }

      if (tela === 'prontuario-paciente') {
        return (
          <>
            <TelaProntuarioPaciente
              usuario={autenticacao.usuario}
              aoSair={aoSair}
              atalhos={atalhos}
              aoClicarUsuario={irParaMeusDados}
            />
            <Notificacoes lista={lista} remover={remover} />
          </>
        )
      }

      if (tela === 'minhas-notificacoes') {
        return (
          <>
            <TelaMinhasNotificacoes
              usuario={autenticacao.usuario}
              aoSair={aoSair}
              atalhos={atalhos}
              aoClicarUsuario={irParaMeusDados}
            />
            <Notificacoes lista={lista} remover={remover} />
          </>
        )
      }

      return (
        <>
          <TelaPaciente
            usuario={autenticacao.usuario}
            aoSair={aoSair}
            atalhos={atalhos}
            aoClicarUsuario={irParaMeusDados}
          />
          <Notificacoes lista={lista} remover={remover} />
        </>
      )
    }

    if (papel === 'medico') {
      if (tela === 'meus-dados-medico') {
        return (
          <>
            <TelaMeusDadosMedico
              usuario={autenticacao.usuario}
              aoSair={aoSair}
              atalhos={atalhos}
              aoClicarUsuario={irParaMeusDados}
            />
            <Notificacoes lista={lista} remover={remover} />
          </>
        )
      }

      if (tela === 'prontuario-medico') {
        return (
          <>
            <TelaProntuarioMedico
              usuario={autenticacao.usuario}
              aoSair={aoSair}
              atalhos={atalhos}
              aoClicarUsuario={irParaMeusDados}
            />
            <Notificacoes lista={lista} remover={remover} />
          </>
        )
      }

      if (tela === 'minhas-avaliacoes-medico') {
        return (
          <>
            <TelaMinhasAvaliacoesMedico
              usuario={autenticacao.usuario}
              aoSair={aoSair}
              atalhos={atalhos}
            />
            <Notificacoes lista={lista} remover={remover} />
          </>
        )
      }

      return (
        <>
          <TelaMedico
            usuario={autenticacao.usuario}
            aoSair={aoSair}
            atalhos={atalhos}
            aoClicarUsuario={irParaMeusDados}
          />
          <Notificacoes lista={lista} remover={remover} />
        </>
      )
    }

    return (
      <>
        <TelaAdmin
          usuario={autenticacao.usuario}
          aoSair={aoSair}
          atalhos={atalhos}
          aoClicarUsuario={irParaMeusDados}
        />
        <Notificacoes lista={lista} remover={remover} />
      </>
    )
  }

  if (tela === 'cadastrar') {
    return <TelaCadastrarSe aoVoltar={() => irPara('login')} />
  }

  if (tela === 'login') {
    return (
        <TelaLogin
            aoEntrar={aoEntrar}
            aoCadastrarSe={() => irPara('cadastrar')}
        />
    )
  }

  return (
      <Inicio
          aoEntrar={() => irPara('login')}
          aoCadastrar={() => irPara('cadastrar')}
      />
  )
}

export default App
