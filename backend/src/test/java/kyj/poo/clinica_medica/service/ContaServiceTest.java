package kyj.poo.clinica_medica.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import kyj.poo.clinica_medica.exception.OperacaoInvalidaException;
import kyj.poo.clinica_medica.model.Conta;
import kyj.poo.clinica_medica.model.Consulta;
import kyj.poo.clinica_medica.model.EstadoDaConsulta;
import kyj.poo.clinica_medica.model.Medico;
import kyj.poo.clinica_medica.model.Notificacao;
import kyj.poo.clinica_medica.model.Paciente;
import kyj.poo.clinica_medica.repository.AvaliacaoRepository;
import kyj.poo.clinica_medica.repository.ContaRepository;
import kyj.poo.clinica_medica.repository.ConsultaRepository;
import kyj.poo.clinica_medica.repository.NotificacaoRepository;
import org.junit.jupiter.api.Test;
import org.mockito.InOrder;

class ContaServiceTest {

    private final ContaRepository contaRepository = mock(ContaRepository.class);
    private final ConsultaRepository consultaRepository = mock(ConsultaRepository.class);
    private final AvaliacaoRepository avaliacaoRepository = mock(AvaliacaoRepository.class);
    private final NotificacaoRepository notificacaoRepository = mock(
        NotificacaoRepository.class
    );
    private final NotificacaoService notificacaoService = new NotificacaoService(
        notificacaoRepository
    );
    private final ContaService servico = new ContaService(
        contaRepository,
        consultaRepository,
        avaliacaoRepository,
        notificacaoService
    );

    @Test
    void devePagarConta() {
        Paciente paciente = mock(Paciente.class);
        Medico medico = mock(Medico.class);
        Consulta consulta = new Consulta(medico, paciente, null, BigDecimal.TEN);
        Conta conta = new Conta(consulta, BigDecimal.TEN);
        conta.setId(10L);

        when(contaRepository.findById(10L)).thenReturn(Optional.of(conta));
        when(contaRepository.save(any(Conta.class))).thenAnswer(inv ->
            inv.getArgument(0)
        );
        when(notificacaoRepository.save(any(Notificacao.class))).thenAnswer(
            inv -> inv.getArgument(0)
        );

        Conta paga = servico.pagar(10L);

        assertTrue(paga.isPaga());
        verify(notificacaoRepository).save(any(Notificacao.class));
    }

    @Test
    void naoDevePagarContaJaPaga() {
        Conta conta = new Conta(null, new BigDecimal("100.00"));
        conta.setId(5L);
        conta.setPaga(true);

        when(contaRepository.findById(5L)).thenReturn(Optional.of(conta));

        assertThrows(OperacaoInvalidaException.class, () ->
            servico.pagar(5L)
        );
        verify(contaRepository, never()).save(any());
        verify(notificacaoRepository, never()).save(any());
    }

    @Test
    void deveListarPorPacienteEPorMedico() {
        Paciente paciente = mock(Paciente.class);
        Medico medico = mock(Medico.class);
        Conta conta = new Conta(null, BigDecimal.TEN);

        when(contaRepository.findByConsulta_Paciente(paciente)).thenReturn(
            List.of(conta)
        );
        when(contaRepository.findByConsulta_Medico(medico)).thenReturn(
            List.of(conta)
        );

        assertEquals(List.of(conta), servico.listarPorPaciente(paciente));
        assertEquals(List.of(conta), servico.listarPorMedico(medico));
        assertThrows(IllegalArgumentException.class, () ->
            servico.listarPorPaciente(null)
        );
        assertThrows(IllegalArgumentException.class, () ->
            servico.listarPorMedico(null)
        );
    }

    @Test
    void deveListarPendentesEPagas() {
        Paciente paciente = mock(Paciente.class);
        Conta pendente = new Conta(null, BigDecimal.TEN);
        Conta paga = new Conta(null, BigDecimal.TEN);
        paga.setPaga(true);

        when(contaRepository.findByPagaFalse()).thenReturn(List.of(pendente));
        when(contaRepository.findByPagaTrue()).thenReturn(List.of(paga));
        when(contaRepository.findByConsulta_Paciente(paciente)).thenReturn(
            List.of(pendente, paga)
        );

        assertEquals(List.of(pendente), servico.listarPendentes());
        assertEquals(List.of(paga), servico.listarPagas());
        assertEquals(List.of(pendente), servico.listarPendentes(paciente));
        assertEquals(List.of(paga), servico.listarPagas(paciente));
    }

    @Test
    void deveExcluirContaESuaConsultaAtrelada() {
        Consulta consulta = new Consulta(
            mock(Medico.class),
            mock(Paciente.class),
            null,
            BigDecimal.TEN
        );
        consulta.setId(7L);
        consulta.setEstado(EstadoDaConsulta.AGENDADA);

        Conta conta = new Conta(consulta, BigDecimal.TEN);
        conta.setId(3L);

        when(contaRepository.findById(3L)).thenReturn(Optional.of(conta));

        servico.excluir(3L);

        verify(consultaRepository).delete(consulta);
        verify(contaRepository).delete(conta);
    }

    @Test
    void naoDeveExcluirContaDeConsultaRealizada() {
        Consulta consulta = new Consulta(
            mock(Medico.class),
            mock(Paciente.class),
            null,
            BigDecimal.TEN
        );
        consulta.setId(7L);
        consulta.setEstado(EstadoDaConsulta.REALIZADA);

        Conta conta = new Conta(consulta, BigDecimal.TEN);
        conta.setId(3L);

        when(contaRepository.findById(3L)).thenReturn(Optional.of(conta));

        assertThrows(OperacaoInvalidaException.class, () ->
            servico.excluir(3L)
        );

        verify(contaRepository, never()).delete(any());
        verify(consultaRepository, never()).delete(any());
        verify(avaliacaoRepository, never()).delete(any());
    }

    @Test
    void deveExcluirContaAntesDaConsultaParaRespeitarAChaveEstrangeira() {
        Consulta consulta = new Consulta(
            mock(Medico.class),
            mock(Paciente.class),
            null,
            BigDecimal.TEN
        );
        consulta.setId(7L);
        consulta.setEstado(EstadoDaConsulta.CANCELADA);

        Conta conta = new Conta(consulta, BigDecimal.TEN);
        conta.setId(3L);

        when(contaRepository.findById(3L)).thenReturn(Optional.of(conta));

        servico.excluir(3L);

        InOrder ordem = inOrder(contaRepository, consultaRepository);
        ordem.verify(contaRepository).delete(conta);
        ordem.verify(consultaRepository).delete(consulta);
    }

    @Test
    void deveExcluirContaSemConsultaAtrelada() {
        Conta conta = new Conta(null, BigDecimal.TEN);
        conta.setId(3L);

        when(contaRepository.findById(3L)).thenReturn(Optional.of(conta));

        servico.excluir(3L);

        verify(contaRepository).delete(conta);
        verify(consultaRepository, never()).delete(any());
    }
}
