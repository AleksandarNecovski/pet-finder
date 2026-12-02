package mk.petfinder;

import com.jayway.jsonpath.JsonPath;
import mk.petfinder.service.AiService;
import mk.petfinder.service.MailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

import java.util.UUID;
import java.util.concurrent.Callable;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Основа за интеграциските тестови: целата апликација (HTTP, безбедност, сервиси, Flyway миграции)
 * врз вистинска Postgres + pgvector база во Docker, иста слика како во docker-compose.yml.
 * Базата се крева еднаш и се дели меѓу сите тест класи.
 *
 * Надворешните сервиси се заменети: AiService (Gemini) и MailService (Gmail),
 * за тестовите да не бараат клуч, интернет и да не праќаат вистински email-ови.
 */
@SpringBootTest
@AutoConfigureMockMvc
public abstract class IntegrationTestBase {

    // Се пушта еднаш за сите класи (Spring го чува контекстот меѓу нив); Testcontainers ја брише на крај.
    @ServiceConnection
    static final PostgreSQLContainer<?> DB = new PostgreSQLContainer<>(
            DockerImageName.parse("pgvector/pgvector:pg16").asCompatibleSubstituteFor("postgres"));

    static {
        DB.start();
    }

    @Autowired
    protected MockMvc mvc;

    @MockitoBean
    protected AiService ai;

    @MockitoBean
    protected MailService mail;

    /** Нов корисник со единствен email; враќа JWT token. */
    protected String registerAndLogin(String name) throws Exception {
        String email = name.toLowerCase() + "-" + UUID.randomUUID().toString().substring(0, 8) + "@example.com";
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "%s", "email": "%s", "password": "lozinka123", "phone": "070 123 456"}
                                """.formatted(name, email)))
                .andExpect(status().isCreated());
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "%s", "password": "lozinka123"}
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    protected ResultActions as(String token, MockHttpServletRequestBuilder request) throws Exception {
        return mvc.perform(request.header(HttpHeaders.AUTHORIZATION, "Bearer " + token));
    }

    protected static String json(ResultActions result) throws Exception {
        return result.andReturn().getResponse().getContentAsString();
    }

    /** Барањето поклопувања е во позадина (@Async), па чекаме додека условот не се исполни (најмногу 10 s). */
    protected static void eventually(Callable<Boolean> condition) throws Exception {
        long deadline = System.currentTimeMillis() + 10_000;
        while (!condition.call()) {
            if (System.currentTimeMillis() > deadline) {
                throw new AssertionError("Условот не се исполни за 10 секунди");
            }
            Thread.sleep(100);
        }
    }
}
