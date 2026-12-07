package kyj.poo.clinica_medica.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import kyj.poo.clinica_medica.model.especialidade.EspecialidadeNome;
import org.junit.jupiter.api.Test;

class EspecialidadeServiceTest {

    private final EspecialidadeService service = new EspecialidadeService();

    @Test
    void deveListarTodosNomesDeEspecialidade() {
        List<String> nomes = service.listarNomes();

        assertEquals(4, nomes.size());
        assertTrue(nomes.contains(EspecialidadeNome.CARDIOLOGIA.getNome()));
        assertTrue(nomes.contains(EspecialidadeNome.CLINICO_GERAL.getNome()));
        assertTrue(nomes.contains(EspecialidadeNome.DERMATOLOGIA.getNome()));
        assertTrue(nomes.contains(EspecialidadeNome.PEDIATRIA.getNome()));
    }
}
