# Clínica Médica

Sistema web de gestão de uma clínica médica, desenvolvido na disciplina de Programação Orientada a Objetos (UECE). Pacientes agendam consultas, médicos registram o atendimento e o administrador acompanha a clínica.

**Status:** projeto finalizado (backend e frontend).

## Funcionalidades

| Perfil | O que faz |
|---|---|
| Paciente | agenda e cancela consultas, paga contas, avalia consultas realizadas, vê o próprio prontuário, as notificações e a posição na lista de espera, busca médicos por nome ou especialidade |
| Médico | marca consultas como realizadas, registra o prontuário, consulta o histórico do paciente e o próprio cadastro |
| Administrador | gerencia os cadastros e a lista de espera e vê as estatísticas da clínica |

## Regras de negócio

- Não é possível agendar em data passada, nem duas consultas do mesmo paciente com o mesmo médico no mesmo dia.
- Cada especialidade tem um limite diário de consultas por médico: 2 em Pediatria e 3 em Cardiologia, Clínico Geral e Dermatologia.
- Se o horário estiver ocupado ou o dia lotado, o paciente entra na lista de espera e é notificado. Quando uma consulta é cancelada, a fila é promovida.
- Quem tem um plano aceito pelo médico não paga. Nos demais casos é gerada uma conta com o valor particular, com acréscimo de 20% em Cardiologia.
- Só consultas realizadas podem ser avaliadas, uma única vez, de 1 a 5 estrelas.

## Tecnologias

| Camada | Stack |
|---|---|
| Backend | Java 21, Spring Boot (Web MVC, Data JPA, Security, Validation), autenticação JWT, Lombok |
| Banco | H2 em arquivo |
| Frontend | React 19, TypeScript, Vite |

Em orientação a objetos, `Paciente` e `Medico` herdam de `Usuario`, e cada especialidade define o próprio limite diário e cálculo de valor (polimorfismo). O diagrama de classes está em [docs/diagrama-classes.mmd](docs/diagrama-classes.mmd).

## Como executar

Requer JDK 21 ou superior e [Bun](https://bun.sh) ou Node.

| Sistema | Comando, na raiz |
|---|---|
| Linux | `./run.sh` |
| Windows | `run.bat` |

A interface abre em `http://localhost:5173` e a API em `http://localhost:8080/api`. A execução manual, os usuários de teste e a lista de endpoints estão em [docs/como-executar.md](docs/como-executar.md).

Testes do backend:

```bash
cd backend
./mvnw test
```

## Equipe

[yhsww](https://github.com/yhsww), [knfnsc](https://github.com/knfnsc) e [julialimaf](https://github.com/julialimaf).
