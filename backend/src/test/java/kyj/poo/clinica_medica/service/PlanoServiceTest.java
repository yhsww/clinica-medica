package kyj.poo.clinica_medica.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import kyj.poo.clinica_medica.model.PlanoNome;
import org.junit.jupiter.api.Test;

class PlanoServiceTest {

    private final PlanoService service = new PlanoService();

    @Test
    void deveListarTodosNomesDePlano() {
        List<String> nomes = service.listarNomes();

        assertEquals(2, nomes.size());
        assertTrue(nomes.contains(PlanoNome.SUS.getNome()));
        assertTrue(nomes.contains(PlanoNome.PARTICULAR.getNome()));
    }
}
