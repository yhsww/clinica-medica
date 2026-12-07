package kyj.poo.clinica_medica.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;
import kyj.poo.clinica_medica.exception.RecursoNaoEncontradoException;
import kyj.poo.clinica_medica.model.Avaliacao;
import kyj.poo.clinica_medica.model.Medico;
import kyj.poo.clinica_medica.model.especialidade.ClinicoGeral;
import kyj.poo.clinica_medica.repository.AvaliacaoRepository;
import kyj.poo.clinica_medica.repository.ConsultaRepository;
import kyj.poo.clinica_medica.repository.CredencialRepository;
import kyj.poo.clinica_medica.repository.EspecialidadeRepository;
import kyj.poo.clinica_medica.repository.MedicoRepository;
import kyj.poo.clinica_medica.repository.PlanoRepository;
import org.junit.jupiter.api.Test;

class MedicoServiceTest {

    private final MedicoRepository medicoRepository = mock(MedicoRepository.class);
    private final AvaliacaoRepository avaliacaoRepository = mock(
        AvaliacaoRepository.class
    );
    private final EspecialidadeRepository especialidadeRepository = mock(
        EspecialidadeRepository.class
    );
    private final CredencialRepository credencialRepository = mock(
        CredencialRepository.class
    );
    private final ConsultaRepository consultaRepository = mock(
        ConsultaRepository.class
    );
    private final PlanoRepository planoRepository = mock(PlanoRepository.class);

    private final MedicoService service = new MedicoService(
        medicoRepository,
        avaliacaoRepository,
        especialidadeRepository,
        credencialRepository,
        consultaRepository,
        planoRepository
    );

    @Test
    void deveSalvarMedicoValido() {
        Medico medico = new Medico();
        medico.setNome("Dr. Teste");
        medico.setEmail("drteste@exemplo.com");
        medico.setEspecialidade(new ClinicoGeral());
        medico.setValorConsultaParticular(BigDecimal.TEN);

        when(medicoRepository.save(medico)).thenReturn(medico);

        Medico resultado = service.salvar(medico);

        assertEquals(medico, resultado);
        verify(medicoRepository).save(medico);
    }

    @Test
    void naoDeveSalvarMedicoNulo() {
        assertThrows(
            IllegalArgumentException.class,
            () -> service.salvar(null)
        );
        verify(medicoRepository, never()).save(any());
    }

    @Test
    void naoDeveSalvarMedicoSemNome() {
        Medico medico = new Medico();
        medico.setNome("");
        medico.setEspecialidade(new ClinicoGeral());
        medico.setValorConsultaParticular(BigDecimal.TEN);

        assertThrows(IllegalArgumentException.class, () ->
            service.salvar(medico)
        );
        verify(medicoRepository, never()).save(any());
    }

    @Test
    void deveBuscarMedicoPorIdExistente() {
        Medico medico = new Medico();
        medico.setId(1L);

        when(medicoRepository.findById(1L)).thenReturn(java.util.Optional.of(medico));

        Medico resultado = service.buscarPorId(1L);

        assertEquals(medico, resultado);
    }

    @Test
    void naoDeveBuscarMedicoPorIdNulo() {
        assertThrows(
            IllegalArgumentException.class,
            () -> service.buscarPorId(null)
        );
    }

    @Test
    void naoDeveBuscarMedicoPorIdInexistente() {
        when(medicoRepository.findById(99L)).thenReturn(java.util.Optional.empty());

        assertThrows(
            RecursoNaoEncontradoException.class,
            () -> service.buscarPorId(99L)
        );
    }

    @Test
    void deveListarAvaliacoesRecentesComLimite() {
        Medico medico = new Medico();
        Avaliacao a1 = new Avaliacao(medico, null, null, 5, "ótimo");
        Avaliacao a2 = new Avaliacao(medico, null, null, 4, "bom");

        when(avaliacaoRepository.findByMedicoOrderByDataHoraDescIdDesc(medico))
            .thenReturn(List.of(a1, a2));

        List<Avaliacao> resultado = service.listarAvaliacoesRecentes(medico, 1);

        assertEquals(1, resultado.size());
        assertEquals(a1, resultado.get(0));
    }
}
