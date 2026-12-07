package kyj.poo.clinica_medica.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;

import kyj.poo.clinica_medica.exception.AcessoNegadoException;
import kyj.poo.clinica_medica.exception.OperacaoInvalidaException;
import kyj.poo.clinica_medica.exception.RecursoNaoEncontradoException;
import kyj.poo.clinica_medica.model.Consulta;
import kyj.poo.clinica_medica.model.EstadoDaConsulta;
import kyj.poo.clinica_medica.model.Medico;
import kyj.poo.clinica_medica.model.Paciente;
import kyj.poo.clinica_medica.model.Prontuario;
import kyj.poo.clinica_medica.repository.ProntuarioRepository;

class ProntuarioServiceTest {

    private final ProntuarioRepository repository = mock(ProntuarioRepository.class);
    private final NotificacaoService notificacaoService = mock(
        NotificacaoService.class
    );
    private final ProntuarioService service = new ProntuarioService(
        repository,
        notificacaoService
    );

    @Test
    void deveCriarProntuarioParaConsultaRealizada() {
        Paciente paciente = new Paciente();
        Medico medico = new Medico();
        Consulta consulta = new Consulta(medico, paciente, null, null);
        consulta.setEstado(EstadoDaConsulta.REALIZADA);

        when(repository.findByConsulta(consulta)).thenReturn(
            java.util.Optional.empty()
        );
        when(repository.save(any(Prontuario.class))).thenAnswer(
            invocacao -> invocacao.getArgument(0)
        );

        Prontuario prontuario = service.criar(
            consulta,
            "Febre",
            "Gripe",
            "Repouso",
            "Dipirona",
            "Nenhum",
            "Acompanhar"
        );

        assertEquals(consulta, prontuario.getConsulta());
        assertEquals("Febre", prontuario.getSintomas());
        verify(repository).save(any(Prontuario.class));
    }

    @Test
    void naoDeveCriarProntuarioParaConsultaNaoRealizada() {
        Paciente paciente = new Paciente();
        Medico medico = new Medico();
        Consulta consulta = new Consulta(medico, paciente, null, null);
        consulta.setEstado(EstadoDaConsulta.AGENDADA);

        assertThrows(
            OperacaoInvalidaException.class,
            () -> service.criar(
                consulta,
                "s",
                "d",
                "t",
                "m",
                "e",
                "o"
            )
        );
        verify(repository, never()).save(any());
    }

    @Test
    void naoDeveCriarProntuarioDuplicado() {
        Paciente paciente = new Paciente();
        Medico medico = new Medico();
        Consulta consulta = new Consulta(medico, paciente, null, null);
        consulta.setEstado(EstadoDaConsulta.REALIZADA);

        when(repository.findByConsulta(consulta)).thenReturn(
            java.util.Optional.of(new Prontuario())
        );

        assertThrows(
            OperacaoInvalidaException.class,
            () -> service.criar(
                consulta,
                "s",
                "d",
                "t",
                "m",
                "e",
                "o"
            )
        );
        verify(repository, never()).save(any());
    }

    @Test
    void deveBuscarProntuarioPorConsultaExistente() {
        Consulta consulta = new Consulta(new Medico(), new Paciente(), null, null);
        Prontuario prontuario = new Prontuario(consulta, "s", "d", "t", "m", "e", "o");

        when(repository.findByConsulta(consulta)).thenReturn(
            java.util.Optional.of(prontuario)
        );

        Prontuario resultado = service.buscarPorConsulta(consulta);

        assertEquals(prontuario, resultado);
    }

    @Test
    void naoDeveBuscarProntuarioInexistente() {
        Consulta consulta = new Consulta(new Medico(), new Paciente(), null, null);

        when(repository.findByConsulta(consulta)).thenReturn(
            java.util.Optional.empty()
        );

        assertThrows(
            RecursoNaoEncontradoException.class,
            () -> service.buscarPorConsulta(consulta)
        );
    }

    @Test
    void naoDevePermitirPacienteAcessarProntuarioDeOutroPaciente() {
        Paciente dono = new Paciente();
        dono.setId(1L);
        Paciente outro = new Paciente();
        outro.setId(2L);
        Medico medico = new Medico();
        Consulta consulta = new Consulta(medico, dono, null, null);
        Prontuario prontuario = new Prontuario(consulta, "s", "d", "t", "m", "e", "o");

        when(repository.findByConsulta(consulta)).thenReturn(
            java.util.Optional.of(prontuario)
        );

        assertThrows(
            AcessoNegadoException.class,
            () -> service.buscarParaPaciente(consulta, outro)
        );
    }

    @Test
    void deveListarHistoricoOrdenadoPorDataDescrescente() {
        Paciente paciente = new Paciente();
        Medico medico = new Medico();
        Consulta c1 = new Consulta(medico, paciente, java.time.LocalDateTime.of(2026, 1, 2, 10, 0), null);
        Consulta c2 = new Consulta(medico, paciente, java.time.LocalDateTime.of(2026, 1, 1, 10, 0), null);
        Prontuario p1 = new Prontuario(c1, "s", "d", "t", "m", "e", "o");
        Prontuario p2 = new Prontuario(c2, "s", "d", "t", "m", "e", "o");

        when(repository.findByConsulta_Paciente(paciente)).thenReturn(
            List.of(p1, p2)
        );

        List<Prontuario> resultado = service.listarHistorico(paciente);

        assertEquals(2, resultado.size());
        assertEquals(
            List.of(p1, p2),
            resultado
        );
    }

    @Test
    void deveIndicarExistenciaDeProntuarioParaConsulta() {
        Consulta consulta = new Consulta(new Medico(), new Paciente(), null, null);

        when(repository.findByConsulta(consulta)).thenReturn(
            java.util.Optional.of(new Prontuario())
        );

        assertTrue(service.existeParaConsulta(consulta));
    }

    @Test
    void deveIndicarNaoExistenciaDeProntuarioParaConsulta() {
        Consulta consulta = new Consulta(new Medico(), new Paciente(), null, null);

        when(repository.findByConsulta(consulta)).thenReturn(
            java.util.Optional.empty()
        );

        assertFalse(service.existeParaConsulta(consulta));
    }
}
