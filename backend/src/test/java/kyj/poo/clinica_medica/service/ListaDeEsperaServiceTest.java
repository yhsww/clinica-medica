package kyj.poo.clinica_medica.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import kyj.poo.clinica_medica.exception.RecursoNaoEncontradoException;
import kyj.poo.clinica_medica.model.ListaDeEspera;
import kyj.poo.clinica_medica.model.Medico;
import kyj.poo.clinica_medica.model.Paciente;
import kyj.poo.clinica_medica.repository.ConsultaRepository;
import kyj.poo.clinica_medica.repository.ListaDeEsperaRepository;
import kyj.poo.clinica_medica.repository.NotificacaoRepository;
import org.junit.jupiter.api.Test;

class ListaDeEsperaServiceTest {

    private final ListaDeEsperaRepository listaRepository = mock(
        ListaDeEsperaRepository.class
    );
    private final ListaDeEsperaService servico = new ListaDeEsperaService(
        listaRepository,
        mock(ConsultaRepository.class),
        mock(NotificacaoRepository.class)
    );

    @Test
    void removerDeveTirarEntradaEReposicionarQuemFicouNaFila() {
        Medico medico = mock(Medico.class);
        LocalDateTime dataHora = LocalDate.now().plusDays(2).atTime(9, 0);
        ListaDeEspera removida = new ListaDeEspera(
            medico,
            mock(Paciente.class),
            dataHora,
            1
        );
        ListaDeEspera segunda = new ListaDeEspera(
            medico,
            mock(Paciente.class),
            dataHora,
            2
        );
        ListaDeEspera terceira = new ListaDeEspera(
            medico,
            mock(Paciente.class),
            dataHora,
            3
        );

        when(listaRepository.findById(5L)).thenReturn(Optional.of(removida));
        when(
            listaRepository.findByMedicoAndDataHoraGreaterThanEqualAndDataHoraLessThanOrderByPosicaoAsc(
                eq(medico),
                any(),
                any()
            )
        ).thenReturn(List.of(segunda, terceira));

        servico.remover(5L);

        verify(listaRepository).delete(removida);
        assertEquals(1, segunda.getPosicao());
        assertEquals(2, terceira.getPosicao());
    }

    @Test
    void removerEntradaInexistenteDeveFalharSemApagarNada() {
        when(listaRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RecursoNaoEncontradoException.class, () ->
            servico.remover(99L)
        );
        verify(listaRepository, never()).delete(any());
    }
}
