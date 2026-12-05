package kyj.poo.clinica_medica.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import kyj.poo.clinica_medica.model.Avaliacao;
import kyj.poo.clinica_medica.model.Consulta;
import kyj.poo.clinica_medica.model.EstadoDaConsulta;
import kyj.poo.clinica_medica.model.Medico;
import kyj.poo.clinica_medica.model.Paciente;
import kyj.poo.clinica_medica.model.especialidade.Cardiologia;
import kyj.poo.clinica_medica.model.especialidade.Especialidade;
import kyj.poo.clinica_medica.model.especialidade.Pediatria;
import kyj.poo.clinica_medica.repository.AvaliacaoRepository;
import kyj.poo.clinica_medica.repository.ConsultaRepository;
import kyj.poo.clinica_medica.repository.MedicoRepository;
import org.junit.jupiter.api.Test;

class EstatisticaServiceTest {

    private final MedicoRepository medicoRepository = mock(
        MedicoRepository.class
    );
    private final ConsultaRepository consultaRepository = mock(
        ConsultaRepository.class
    );
    private final AvaliacaoRepository avaliacaoRepository = mock(
        AvaliacaoRepository.class
    );
    private final EstatisticaService servico = new EstatisticaService(
        medicoRepository,
        consultaRepository,
        avaliacaoRepository
    );

    private Medico medico(Long id, String nome) {
        Medico m = new Medico(
            nome,
            nome.toLowerCase() + "@clinica.com",
            new Cardiologia(),
            BigDecimal.TEN
        );
        m.setId(id);
        return m;
    }

    private Consulta consulta(Long id, Medico medico, EstadoDaConsulta estado) {
        Consulta c = new Consulta(
            medico,
            mock(Paciente.class),
            LocalDateTime.now(),
            BigDecimal.TEN
        );
        c.setId(id);
        c.setEstado(estado);
        return c;
    }

    private Avaliacao avaliacao(Long id, Medico medico, Integer estrelas) {
        Avaliacao a = new Avaliacao(
            medico,
            mock(Paciente.class),
            null,
            estrelas,
            null
        );
        a.setId(id);
        return a;
    }

    @Test
    void medicoMaisBemAvaliadoDeveRetornarOMaiorMedia() {
        Medico cardiologista = medico(1L, "Cardiologista");
        Medico pediatra = medico(2L, "Pediatra");

        when(medicoRepository.findAll()).thenReturn(
            List.of(cardiologista, pediatra)
        );
        when(avaliacaoRepository.findAll()).thenReturn(
            List.of(
                avaliacao(1L, cardiologista, 5),
                avaliacao(2L, cardiologista, 4),
                avaliacao(3L, pediatra, 3),
                avaliacao(4L, pediatra, 2)
            )
        );

        Optional<Medico> melhor = servico.medicoMaisBemAvaliado();

        assertTrue(melhor.isPresent());
        assertEquals("Cardiologista", melhor.get().getNome());
        assertEquals(4.5, servico.calcularMediaDoMedico(cardiologista));
    }

    @Test
    void medicoMaisBemAvaliadoDeveRetornarVazioQuandoNenhumTemAvaliacoes() {
        Medico cardiologista = medico(1L, "Cardiologista");

        when(medicoRepository.findAll()).thenReturn(List.of(cardiologista));
        when(avaliacaoRepository.findAll()).thenReturn(List.of());

        assertFalse(servico.medicoMaisBemAvaliado().isPresent());
    }

    @Test
    void calcularMediaDoMedicoDeveLancarQuandoMedicoNulo() {
        assertThrows(IllegalArgumentException.class, () ->
            servico.calcularMediaDoMedico(null)
        );
    }

    @Test
    void calcularMediaDoMedicoDeveRetornarZeroQuandoNaoTemAvaliacoes() {
        Medico cardiologista = medico(1L, "Cardiologista");

        when(avaliacaoRepository.findAll()).thenReturn(List.of());

        assertEquals(0.0, servico.calcularMediaDoMedico(cardiologista));
    }

    @Test
    void calcularMediaDoMedicoDeveCalcularMediaDasEstrelas() {
        Medico cardiologista = medico(1L, "Cardiologista");

        when(avaliacaoRepository.findAll()).thenReturn(
            List.of(
                avaliacao(1L, cardiologista, 5),
                avaliacao(2L, cardiologista, 3),
                avaliacao(3L, cardiologista, 4)
            )
        );

        assertEquals(4.0, servico.calcularMediaDoMedico(cardiologista));
    }

    @Test
    void mediaGeralAvaliacoesDeveCalcularMediaDeTodas() {
        Medico cardiologista = medico(1L, "Cardiologista");

        when(avaliacaoRepository.findAll()).thenReturn(
            List.of(
                avaliacao(1L, cardiologista, 5),
                avaliacao(2L, cardiologista, 3)
            )
        );

        assertEquals(4.0, servico.mediaGeralAvaliacoes());
    }

    @Test
    void mediaGeralAvaliacoesDeveRetornarZeroQuandoNaoTemAvaliacoes() {
        when(avaliacaoRepository.findAll()).thenReturn(List.of());

        assertEquals(0.0, servico.mediaGeralAvaliacoes());
    }

    @Test
    void totalConsultasRealizadasDeveContarApenasRealizadas() {
        Medico cardiologista = medico(1L, "Cardiologista");

        when(consultaRepository.findAll()).thenReturn(
            List.of(
                consulta(1L, cardiologista, EstadoDaConsulta.REALIZADA),
                consulta(2L, cardiologista, EstadoDaConsulta.REALIZADA),
                consulta(3L, cardiologista, EstadoDaConsulta.AGENDADA),
                consulta(4L, cardiologista, EstadoDaConsulta.CANCELADA)
            )
        );

        assertEquals(2, servico.totalConsultasRealizadas());
    }

    @Test
    void consultasPorMedicoDeveAgruparApenasRealizadas() {
        Medico cardiologista = medico(1L, "Cardiologista");
        Medico pediatra = medico(2L, "Pediatra");

        when(consultaRepository.findAll()).thenReturn(
            List.of(
                consulta(1L, cardiologista, EstadoDaConsulta.REALIZADA),
                consulta(2L, cardiologista, EstadoDaConsulta.REALIZADA),
                consulta(3L, pediatra, EstadoDaConsulta.REALIZADA),
                consulta(4L, cardiologista, EstadoDaConsulta.AGENDADA)
            )
        );

        Map<Medico, Long> resultado = servico.consultasPorMedico();

        assertEquals(2, resultado.get(cardiologista));
        assertEquals(1, resultado.get(pediatra));
    }

    @Test
    void especialidadeMaisProcuradaDeveRetornarOMaisProcuradaExcluindoCanceladas() {
        Medico cardiologista = medico(1L, "Cardiologista");
        cardiologista.setEspecialidade(new Cardiologia());
        Medico pediatra = medico(2L, "Pediatra");
        pediatra.setEspecialidade(new Pediatria());

        when(consultaRepository.findAll()).thenReturn(
            List.of(
                consulta(1L, cardiologista, EstadoDaConsulta.AGENDADA),
                consulta(2L, cardiologista, EstadoDaConsulta.REALIZADA),
                consulta(3L, pediatra, EstadoDaConsulta.AGENDADA),
                consulta(4L, pediatra, EstadoDaConsulta.AGENDADA),
                consulta(5L, pediatra, EstadoDaConsulta.REALIZADA),
                consulta(6L, cardiologista, EstadoDaConsulta.CANCELADA)
            )
        );

        Optional<Especialidade> maisProcurada =
            servico.especialidadeMaisProcurada();

        assertTrue(maisProcurada.isPresent());
        assertEquals("Pediatria", maisProcurada.get().getNome());
    }

    @Test
    void especialidadeMaisProcuradaDeveRetornarVazioQuandoNaoTemConsultas() {
        when(consultaRepository.findAll()).thenReturn(List.of());

        assertFalse(servico.especialidadeMaisProcurada().isPresent());
    }
}
