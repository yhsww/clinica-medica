package kyj.poo.clinica_medica.service;

import java.util.List;
import kyj.poo.clinica_medica.exception.OperacaoInvalidaException;
import kyj.poo.clinica_medica.exception.RecursoNaoEncontradoException;
import kyj.poo.clinica_medica.model.Avaliacao;
import kyj.poo.clinica_medica.model.Conta;
import kyj.poo.clinica_medica.model.Consulta;
import kyj.poo.clinica_medica.model.EstadoDaConsulta;
import kyj.poo.clinica_medica.model.Medico;
import kyj.poo.clinica_medica.model.Paciente;
import kyj.poo.clinica_medica.repository.AvaliacaoRepository;
import kyj.poo.clinica_medica.repository.ContaRepository;
import kyj.poo.clinica_medica.repository.ConsultaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContaService {

    private final ContaRepository contaRepository;
    private final ConsultaRepository consultaRepository;
    private final AvaliacaoRepository avaliacaoRepository;

    public ContaService(
        ContaRepository contaRepository,
        ConsultaRepository consultaRepository,
        AvaliacaoRepository avaliacaoRepository
    ) {
        this.contaRepository = contaRepository;
        this.consultaRepository = consultaRepository;
        this.avaliacaoRepository = avaliacaoRepository;
    }

    public List<Conta> listarTodos() {
        return contaRepository.findAll();
    }

    public List<Conta> listarPorPaciente(Paciente paciente) {
        if (paciente == null) {
            throw new IllegalArgumentException("O paciente é obrigatório.");
        }

        return contaRepository.findByConsulta_Paciente(paciente);
    }

    public List<Conta> listarPorMedico(Medico medico) {
        if (medico == null) {
            throw new IllegalArgumentException("O médico é obrigatório.");
        }

        return contaRepository.findByConsulta_Medico(medico);
    }

    public List<Conta> listarPendentes() {
        return contaRepository.findByPagaFalse();
    }

    public List<Conta> listarPagas() {
        return contaRepository.findByPagaTrue();
    }

    public List<Conta> listarPendentes(Paciente paciente) {
        return listarPorPaciente(paciente)
            .stream()
            .filter(conta -> !conta.isPaga())
            .toList();
    }

    public List<Conta> listarPagas(Paciente paciente) {
        return listarPorPaciente(paciente)
            .stream()
            .filter(Conta::isPaga)
            .toList();
    }

    public Conta buscarPorId(Long contaId) {
        if (contaId == null) {
            throw new IllegalArgumentException("O ID da conta é obrigatório.");
        }

        return contaRepository
            .findById(contaId)
            .orElseThrow(() ->
                new RecursoNaoEncontradoException("Conta não encontrada.")
            );
    }

    @Transactional
    public Conta pagar(Long contaId) {
        Conta conta = buscarPorId(contaId);

        if (conta.isPaga()) {
            throw new OperacaoInvalidaException("Esta conta já foi paga.");
        }

        conta.setPaga(true);

        return contaRepository.save(conta);
    }

    /**
     * Exclui a conta junto com a consulta atrelada. Consultas realizadas fazem
     * parte do histórico do paciente (prontuário, avaliação) e não podem ser
     * apagadas (§12), então a conta delas também fica preservada.
     */
    @Transactional
    public void excluir(Long contaId) {
        Conta conta = buscarPorId(contaId);
        Consulta consulta = conta.getConsulta();

        if (
            consulta != null &&
            consulta.getEstado() == EstadoDaConsulta.REALIZADA
        ) {
            throw new OperacaoInvalidaException(
                "Não é possível excluir a conta de uma consulta realizada: ela faz parte do histórico do paciente."
            );
        }

        // A conta aponta para a consulta: ela sai primeiro para não violar a FK
        contaRepository.delete(conta);

        if (consulta != null) {
            avaliacaoRepository
                .findByConsulta(consulta)
                .ifPresent(avaliacaoRepository::delete);
            consultaRepository.delete(consulta);
        }
    }
}
