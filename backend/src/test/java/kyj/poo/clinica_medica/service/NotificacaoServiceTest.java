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
import kyj.poo.clinica_medica.exception.RecursoNaoEncontradoException;
import kyj.poo.clinica_medica.model.Notificacao;
import kyj.poo.clinica_medica.model.Paciente;
import kyj.poo.clinica_medica.repository.NotificacaoRepository;
import org.junit.jupiter.api.Test;

class NotificacaoServiceTest {

    private final NotificacaoRepository repository = mock(
        NotificacaoRepository.class
    );
    private final NotificacaoService service = new NotificacaoService(repository);

    @Test
    void deveCriarNotificacao() {
        Paciente paciente = new Paciente();
        paciente.setId(1L);

        when(repository.save(any(Notificacao.class))).thenAnswer(
            invocacao -> invocacao.getArgument(0)
        );

        Notificacao notificacao = service.criar(
            paciente,
            "Consulta marcada com sucesso."
        );

        assertEquals("Consulta marcada com sucesso.", notificacao.getMensagem());
        assertFalse(notificacao.isLida());
        verify(repository).save(any(Notificacao.class));
    }

    @Test
    void naoDeveCriarNotificacaoComPacienteNulo() {
        assertThrows(
            IllegalArgumentException.class,
            () -> service.criar(null, "mensagem")
        );
        verify(repository, never()).save(any());
    }

    @Test
    void naoDeveCriarNotificacaoComMensagemEmBranco() {
        Paciente paciente = new Paciente();

        assertThrows(
            IllegalArgumentException.class,
            () -> service.criar(paciente, "")
        );
        assertThrows(
            IllegalArgumentException.class,
            () -> service.criar(paciente, "   ")
        );
        assertThrows(
            IllegalArgumentException.class,
            () -> service.criar(paciente, null)
        );
        verify(repository, never()).save(any());
    }

    @Test
    void deveListarNaoLidas() {
        Paciente paciente = new Paciente();
        paciente.setId(1L);
        Notificacao n1 = new Notificacao(paciente, "Notificação 1");
        n1.setLida(false);
        Notificacao n2 = new Notificacao(paciente, "Notificação 2");
        n2.setLida(false);
        Notificacao lida = new Notificacao(paciente, "Notificação lida");
        lida.setLida(true);

        when(repository.findByPacienteAndLidaFalseOrderByDataHoraDesc(paciente))
            .thenReturn(List.of(n1, n2));

        List<Notificacao> resultado = service.listarNaoLidas(paciente);

        assertEquals(2, resultado.size());
        assertFalse(resultado.contains(lida));
    }

    @Test
    void deveMarcarComoLida() {
        Notificacao notificacao = new Notificacao(new Paciente(), "mensagem");
        notificacao.setId(5L);
        notificacao.setLida(false);

        when(repository.findById(5L)).thenReturn(
            java.util.Optional.of(notificacao)
        );
        when(repository.save(any(Notificacao.class))).thenAnswer(
            invocacao -> invocacao.getArgument(0)
        );

        Notificacao marcada = service.marcarComoLida(5L);

        assertTrue(marcada.isLida());
        verify(repository).save(notificacao);
    }

    @Test
    void deveLancarExcecaoAoMarcarInexistenteComoLida() {
        when(repository.findById(99L)).thenReturn(java.util.Optional.empty());

        assertThrows(
            RecursoNaoEncontradoException.class,
            () -> service.marcarComoLida(99L)
        );
    }

    @Test
    void naoDeveBuscarPorIdNulo() {
        assertThrows(
            IllegalArgumentException.class,
            () -> service.buscarPorId(null)
        );
    }
}
