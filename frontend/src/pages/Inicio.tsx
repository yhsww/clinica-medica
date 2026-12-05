import { useEffect, useState } from 'react'
import './Inicio.css'

type PropriedadesInicio = {
    aoCadastrar: () => void
    aoEntrar: () => void
}

type Bolinha = { x: number; y: number; cor: string }

type Beneficio = {
    titulo: string
    bolinhas: Bolinha[]
    largura: number
    altura: number
}

type Slide = { frase: string; apoio: string; fundo: string }

const AMARELO = '#FFD000'
const OURO = '#E0A94A'

const SLIDES: Slide[] = [
    {
        frase: 'Sua saúde em boas mãos.',
        apoio: 'Cadastre-se e acompanhe tudo em um só lugar.',
        fundo: '#C9D1DB',
    },
    {
        frase: 'Agende consultas sem sair de casa.',
        apoio: 'Escolha o médico e o horário que combinam com você.',
        fundo: '#F2D48A',
    },
    {
        frase: 'Médicos e pacientes mais próximos.',
        apoio: 'Conversa clara e histórico sempre organizado.',
        fundo: '#D9CCEB',
    },
    {
        frase: 'Cuidar de você é o nosso trabalho.',
        apoio: 'Segurança e atenção em cada etapa do atendimento.',
        fundo: '#BFDCCB',
    },
]

const BENEFICIOS: Beneficio[] = [
    {
        titulo: 'Acesso de médicos e pacientes',
        largura: 44,
        altura: 22,
        bolinhas: [
            { x: 11, y: 11, cor: AMARELO },
            { x: 33, y: 11, cor: AMARELO },
        ],
    },
    {
        titulo: 'Maior flexibilidade',
        largura: 44,
        altura: 44,
        bolinhas: [
            { x: 11, y: 11, cor: OURO },
            { x: 33, y: 11, cor: OURO },
            { x: 11, y: 33, cor: OURO },
            { x: 33, y: 33, cor: OURO },
        ],
    },
    {
        titulo: 'Mais segurança',
        largura: 66,
        altura: 22,
        bolinhas: [
            { x: 11, y: 11, cor: AMARELO },
            { x: 33, y: 11, cor: OURO },
            { x: 55, y: 11, cor: AMARELO },
        ],
    },
    {
        titulo: 'Mais interação',
        largura: 22,
        altura: 44,
        bolinhas: [
            { x: 11, y: 11, cor: AMARELO },
            { x: 11, y: 33, cor: AMARELO },
        ],
    },
]

const PASSOS = [
    { titulo: 'Crie sua conta', texto: 'Informe nome, e-mail e uma senha.' },
    { titulo: 'Escolha seu perfil', texto: 'Cadastre-se como paciente ou como médico.' },
    { titulo: 'Complete seus dados', texto: 'Preencha as informações do seu perfil.' },
    { titulo: 'Comece a usar', texto: 'Entre e acesse a sua tela inicial.' },
]

function LogoX() {
    return (
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <path
                d="M4 4h6l6 7 6-7h6L19 16l9 12h-6l-6-8-6 8H4l9-12z"
                fill="#170A4A"
            />
        </svg>
    )
}

function IconeBolinhas({ bolinhas, largura, altura }: Omit<Beneficio, 'titulo'>) {
    return (
        <svg width={largura} height={altura} viewBox={`0 0 ${largura} ${altura}`} aria-hidden="true">
            {bolinhas.map((b, i) => (
                <circle key={i} cx={b.x} cy={b.y} r={11} fill={b.cor} />
            ))}
        </svg>
    )
}

function Carrossel() {
    const [indice, setIndice] = useState(0)
    const [pausado, setPausado] = useState(false)

    const irPara = (i: number) => setIndice((i + SLIDES.length) % SLIDES.length)

    useEffect(() => {
        if (pausado) return
        const id = window.setTimeout(
            () => setIndice((i) => (i + 1) % SLIDES.length),
            5000,
        )
        return () => window.clearTimeout(id)
    }, [indice, pausado])

    return (
        <section
            className="carrossel"
            aria-roledescription="carrossel"
            aria-label="Destaques"
            onMouseEnter={() => setPausado(true)}
            onMouseLeave={() => setPausado(false)}
        >
            <div
                className="carrossel__trilho"
                style={{ transform: `translateX(-${indice * 100}%)` }}
            >
                {SLIDES.map((s, i) => (
                    <article
                        key={s.frase}
                        className="carrossel__slide"
                        style={{ background: s.fundo }}
                        aria-hidden={i !== indice}
                    >
                        <h2>{s.frase}</h2>
                        <p>{s.apoio}</p>
                    </article>
                ))}
            </div>

            <button
                className="carrossel__seta carrossel__seta--esq"
                onClick={() => irPara(indice - 1)}
                aria-label="Slide anterior"
            >
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                    <path d="M11 3L5 9l6 6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <button
                className="carrossel__seta carrossel__seta--dir"
                onClick={() => irPara(indice + 1)}
                aria-label="Próximo slide"
            >
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                    <path d="M7 3l6 6-6 6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <div className="carrossel__pontos">
                {SLIDES.map((s, i) => (
                    <button
                        key={s.frase}
                        className={`carrossel__ponto${i === indice ? ' carrossel__ponto--ativo' : ''}`}
                        onClick={() => irPara(i)}
                        aria-label={`Ir para o slide ${i + 1}`}
                        aria-current={i === indice}
                    />
                ))}
            </div>
        </section>
    )
}

export default function Inicio({ aoCadastrar, aoEntrar }: PropriedadesInicio) {
    return (
        <div className="inicio">
            <header className="cabecalho">
                <div className="cabecalho__marca">
                    <LogoX />
                    <span>
                        Clínica -Saúde
                        <br />
                        KYJ
                    </span>
                </div>
                <button className="botao-texto" onClick={aoEntrar}>
                    Entrar
                </button>
            </header>

            <Carrossel />

            <section className="sobre">
                <div className="foto sobre__fotoA">foto qualquer</div>
                <div className="foto sobre__fotoB">foto qualquer</div>
                <p className="sobre__texto">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
                    incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
                    exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure
                    dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
                </p>
            </section>

            <section className="destaque">
                <div className="foto destaque__foto" />
                <div className="destaque__texto">
                    <h2>
                        Lorem ipsum
                        <br />
                        dolor sit amet,
                    </h2>
                    <p>
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
                        incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
                        exercitation.
                    </p>
                </div>
            </section>

            <section className="beneficios">
                <h2>
                    Benefícios de se
                    <br />
                    cadastrar....
                </h2>
                <ul className="beneficios__lista">
                    {BENEFICIOS.map((b) => (
                        <li key={b.titulo}>
                            <div className="beneficios__icone">
                                <IconeBolinhas bolinhas={b.bolinhas} largura={b.largura} altura={b.altura} />
                            </div>
                            <strong>{b.titulo}</strong>
                        </li>
                    ))}
                </ul>
                <button className="botao botao--claro" onClick={aoCadastrar}>
                    Cadastre-se
                </button>
            </section>

            <section className="passos">
                <div className="passos__titulo">
                    <h2>
                        Passo a passo
                        <br />
                        da cadastro
                    </h2>
                    <button className="botao" onClick={aoCadastrar}>
                        Inscreva-se
                    </button>
                </div>
                <ol className="linha-tempo">
                    {PASSOS.map((p) => (
                        <li key={p.titulo}>
                            <span className="linha-tempo__ponto" />
                            <div>
                                <strong>{p.titulo}</strong>
                                <p>{p.texto}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>



            <div className="faixa" />



            <footer className="rodape" />
        </div>
    )
}