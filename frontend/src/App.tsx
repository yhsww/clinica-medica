import { useEffect, useState } from 'react'
import Inicio from './pages/Inicio'
import TelaLogin from './pages/Login'
import TelaAdmin from './pages/HomeAdmin'
import TelaPaciente from './pages/HomePaciente'
import TelaMedico from './pages/HomeMedico'
import TelaCadastrarSe from './pages/CadastrarSe'
import Notificacoes from './components/Notificacoes'
import { ProvedorNotificacoes, usarNotificacoes } from './hooks/useNotificacoes'
import type { Usuario } from './types'
import './pages/paginas.css'

type Tela = 'inicio' | 'login' | 'cadastrar'

type EstadoAutenticacao = {
  autenticado: boolean
  usuario: Usuario | null
}

function telaDaUrl(): Tela {
  const hash = window.location.hash.replace('#', '')
  return hash === 'login' || hash === 'cadastrar' ? hash : 'inicio'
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
    window.location.hash = destino === 'inicio' ? '' : destino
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
    const telaAutenticada =
      autenticacao.usuario.papel === 'paciente'
        ? <TelaPaciente usuario={autenticacao.usuario} aoSair={aoSair} />
        : autenticacao.usuario.papel === 'medico'
          ? <TelaMedico usuario={autenticacao.usuario} aoSair={aoSair} />
          : <TelaAdmin usuario={autenticacao.usuario} aoSair={aoSair} />

    return (
      <>
        {telaAutenticada}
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