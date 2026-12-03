package mk.petfinder;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Проверка „од нула“: на празна база, после сите миграции, демо корисниците (V2) може да се најават
 * и веднаш имаат поклопувања и известувања (V7).
 */
class DemoDataIntegrationTest extends IntegrationTestBase {

    @Test
    void demoUsersHaveMatchesAndNotificationsFromTheStart() throws Exception {
        String ana = login("ana@example.com");
        String marko = login("marko@example.com");

        // Ана: „Можно поклопување“ за Чарли, Мики и пронајдената персиска мачка,
        // плус „Поклопувањето е потврдено“ (Марко потврдил дека тоа е Снежана)
        String anaNotifications = json(as(ana, get("/api/notifications")).andExpect(status().isOk()));
        List<String> anaTypes = JsonPath.read(anaNotifications, "$[*].type");
        assertThat(anaTypes).hasSize(4).containsOnlyOnce("MATCH_CONFIRMED");
        List<Object> scores = JsonPath.read(anaNotifications, "$[*].score");
        assertThat(scores).allSatisfy(s -> assertThat(((Number) s).doubleValue()).isBetween(0.7, 1.0));

        // Марко: три „Можно поклопување“
        List<String> markoTypes = JsonPath.read(json(as(marko, get("/api/notifications"))), "$[*].type");
        assertThat(markoTypes).hasSize(3).containsOnly("NEW_MATCH");

        // Чарли има поклопување со пронајдениот бигл, со двете пријави и контакт
        String mine = json(as(ana, get("/api/reports/mine")));
        int charlie = JsonPath.<List<Integer>>read(mine, "$[?(@.name == 'Чарли')].id").get(0);
        String matches = json(as(ana, get("/api/reports/{id}/matches", charlie)).andExpect(status().isOk()));
        assertThat(JsonPath.<String>read(matches, "$[0].foundReport.breed")).isEqualTo("Бигл (претпоставка)");
        assertThat(JsonPath.<Double>read(matches, "$[0].distanceM")).isBetween(500.0, 1500.0);
        assertThat(JsonPath.<String>read(matches, "$[0].foundReport.contact.phone")).isNotBlank();
    }

    private String login(String email) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\": \"%s\", \"password\": \"demo1234\"}".formatted(email)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }
}
