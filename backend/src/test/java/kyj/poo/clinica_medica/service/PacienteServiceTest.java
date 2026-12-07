package kyj.poo.clinica_medica.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import kyj.poo.clinica_medica.exception.RecursoNaoEncontradoException;
import kyj.poo.clinica_medica.model.Paciente;
import kyj.poo.clinica_medica.model.Plano;
import kyj.poo.clinica_medica.repository.ConsultaRepository;
import kyj.poo.clinica_medica.repository.CredencialRepository;
import kyj.poo.clinica_medica.repository.PacienteRepository;
import kyj.poo.clinica_medica.repository.PlanoRepository;
import org.junit.jupiter.api.Test;

class PacienteServiceTest {

    private final PacienteRepository pacienteRepository = mock(
        PacienteRepository.class
    );
    private final PlanoRepository planoRepository = mock(PlanoRepository.class);
    private final CredencialRepository credencialRepository = mock(
        CredencialRepository.class
    );
    private final ConsultaRepository consultaRepository = mock(
        ConsultaRepository.class
    );
    private final NotificacaoService notificacaoService = mock(
        NotificacaoService.class
    );
    private final PacienteService service = new PacienteService(
        pacienteRepository,
        planoRepository,
        credencialRepository,
        consultaRepository,
        notificacaoService
    );

    @Test
    void deveSalvarPacienteValido() {
        Paciente paciente = new Paciente();
        paciente.setNome("Paciente Teste");
        paciente.setEmail("paciente@exemplo.com");
        paciente.setIdade(30);

        when(pacienteRepository.save(paciente)).thenReturn(paciente);

        Paciente resultado = service.salvar(paciente);

        assertEquals(paciente, resultado);
        verify(pacienteRepository).save(paciente);
    }

    @Test
    void naoDeveSalvarPacienteNulo() {
        assertThrows(
            IllegalArgumentException.class,
            () -> service.salvar(null)
        );
        verify(pacienteRepository, never()).save(any());
    }

    @Test
    void naoDeveSalvarPacienteSemNome() {
        Paciente paciente = new Paciente();
        paciente.setNome("");
        paciente.setEmail("paciente@exemplo.com");
        paciente.setIdade(30);

        assertThrows(IllegalArgumentException.class, () ->
            service.salvar(paciente)
        );
        verify(pacienteRepository, never()).save(any());
    }

    @Test
    void naoDeveSalvarPacienteComIdadeInvalida() {
        Paciente paciente = new Paciente();
        paciente.setNome("Paciente");
        paciente.setEmail("paciente@exemplo.com");
        paciente.setIdade(0);

        assertThrows(IllegalArgumentException.class, () ->
            service.salvar(paciente)
        );
        verify(pacienteRepository, never()).save(any());
    }

    @Test
    void deveBuscarPacientePorIdExistente() {
        Paciente paciente = new Paciente();
        paciente.setId(1L);

        when(pacienteRepository.findById(1L)).thenReturn(
            java.util.Optional.of(paciente)
        );

        Paciente resultado = service.buscarPorId(1L);

        assertEquals(paciente, resultado);
    }

    @Test
    void naoDeveBuscarPacientePorIdNulo() {
        assertThrows(
            IllegalArgumentException.class,
            () -> service.buscarPorId(null)
        );
    }

    @Test
    void naoDeveBuscarPacientePorIdInexistente() {
        when(pacienteRepository.findById(99L)).thenReturn(java.util.Optional.empty());

        assertThrows(
            RecursoNaoEncontradoException.class,
            () -> service.buscarPorId(99L)
        );
    }

    @Test
    void deveListarTodos() {
        Paciente p1 = new Paciente();
        Paciente p2 = new Paciente();

        when(pacienteRepository.findAll()).thenReturn(List.of(p1, p2));

        assertEquals(List.of(p1, p2), service.listarTodos());
    }

    @Test
    void deveListarPorPlano() {
        Plano plano = new Plano("SUS");
        Paciente paciente = new Paciente();

        when(planoRepository.findByNomeIgnoreCase("SUS")).thenReturn(
            java.util.Optional.of(plano)
        );
        when(pacienteRepository.findByPlanoSaude(plano)).thenReturn(
            List.of(paciente)
        );

        assertEquals(List.of(paciente), service.listarPorPlano(plano));
    }

    @Test
    void naoDeveListarPorPlanoNulo() {
        assertThrows(
            IllegalArgumentException.class,
            () -> service.listarPorPlano(null)
        );
    }
}
