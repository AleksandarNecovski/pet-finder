package mk.petfinder;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.startsWith;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.Mockito.after;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Главниот тек од почеток до крај, преку HTTP, со вистинска база:
 * Ана губи куче → Марко наоѓа куче 800 m подалеку → поклопување (pgvector) →
 * известувања и email до двајцата → Ана потврдува → Марко добива известување → Ана ја затвора пријавата.
 *
 * Пријавите се во Битола, далеку од демо пријавите во Скопје (V2), за да не се мешаат.
 */
class MatchingFlowIntegrationTest extends IntegrationTestBase {

    private static final double LAT = 41.0310, LNG = 21.3347;        // Битола, центар
    private static final double LAT_800M = 41.0382, LNG_800M = 21.3347;   // ~800 m северно

    @BeforeEach
    void sameVectorForEveryDescription() {
        // „AI“ враќа ист вектор за секој опис → косинусна сличност 1.0 во pgvector
        float[] v = new float[1536];
        Arrays.fill(v, (float) (1 / Math.sqrt(1536)));
        when(ai.embed(anyString())).thenReturn(Optional.of(v));
    }

    @Test
    void lostAndFoundDogNearbyBecomeAMatchThatCanBeConfirmed() throws Exception {
        String ana = registerAndLogin("Ana");
        String marko = registerAndLogin("Marko");

        long lostId = createReport(ana, "LOST", "DOG", LAT, LNG, "Макс");
        long foundId = createReport(marko, "FOUND", "DOG", LAT_800M, LNG_800M, null);

        // 1) Поклопувањето се создава во позадина
        eventually(() -> JsonPath.<List<?>>read(json(as(ana, get("/api/reports/{id}/matches", lostId))), "$").size() == 1);
        String matches = json(as(ana, get("/api/reports/{id}/matches", lostId)).andExpect(status().isOk()));
        long matchId = ((Number) JsonPath.read(matches, "$[0].id")).longValue();
        assertThat(((Number) JsonPath.read(matches, "$[0].lostReportId")).longValue()).isEqualTo(lostId);
        assertThat(((Number) JsonPath.read(matches, "$[0].foundReportId")).longValue()).isEqualTo(foundId);
        assertThat(JsonPath.<String>read(matches, "$[0].status")).isEqualTo("NEW");
        assertThat(JsonPath.<Double>read(matches, "$[0].score")).isGreaterThanOrEqualTo(0.70);
        assertThat(JsonPath.<Double>read(matches, "$[0].distanceM")).isBetween(700.0, 900.0);
        // во поклопувањето Ана го гледа контактот на Марко
        assertThat(JsonPath.<String>read(matches, "$[0].foundReport.contact.phone")).isEqualTo("070 123 456");

        // 2) Двајцата добиваат известување во апликацијата и email
        as(ana, get("/api/notifications"))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].message", startsWith("Можно поклопување за Макс")))
                .andExpect(jsonPath("$[0].type").value("NEW_MATCH"))
                .andExpect(jsonPath("$[0].score").value(org.hamcrest.Matchers.greaterThanOrEqualTo(0.70)))
                .andExpect(jsonPath("$[0].distanceM").value(org.hamcrest.Matchers.closeTo(800.0, 100.0)))
                .andExpect(jsonPath("$[0].reportId").value(lostId))
                .andExpect(jsonPath("$[0].isRead").value(false));
        as(marko, get("/api/notifications"))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].reportId").value(foundId));
        verify(mail, after(1500).times(1)).send(contains("ana-"), org.mockito.ArgumentMatchers.startsWith("Шапа: Можно поклопување"), anyString(), anyString());
        verify(mail, after(1500).times(1)).send(contains("marko-"), org.mockito.ArgumentMatchers.startsWith("Шапа: Можно поклопување"), anyString(), anyString());

        // 3) „Мои пријави“ го брои новото поклопување
        as(ana, get("/api/reports/mine"))
                .andExpect(jsonPath("$[0].id").value(lostId))
                .andExpect(jsonPath("$[0].newMatchCount").value(1));

        // 4) Ана потврдува → Марко добива второ известување
        as(ana, put("/api/matches/{id}", matchId).contentType(MediaType.APPLICATION_JSON).content("{\"status\": \"CONFIRMED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));
        as(marko, get("/api/notifications"))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].message", startsWith("Поклопувањето е потврдено")))
                .andExpect(jsonPath("$[0].type").value("MATCH_CONFIRMED"));
        as(ana, get("/api/reports/mine")).andExpect(jsonPath("$[0].newMatchCount").value(0));

        // 5) Ана ја затвора пријавата: повеќе не е на мапата
        as(ana, put("/api/reports/{id}/resolve", lostId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESOLVED"));
        String map = json(mvc.perform(get("/api/reports").param("lat", "" + LAT).param("lng", "" + LNG).param("radiusKm", "2")));
        assertThat(JsonPath.<List<Integer>>read(map, "$[*].id")).doesNotContain((int) lostId).contains((int) foundId);
    }

    @Test
    void otherUsersCannotSeeOrChangeSomeoneElsesReport() throws Exception {
        String owner = registerAndLogin("Owner");
        String stranger = registerAndLogin("Stranger");
        long id = createReport(owner, "LOST", "CAT", 41.1172, 20.8016, "Мачорот");   // Охрид

        as(stranger, get("/api/reports/{id}/matches", id))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.detail", containsString("сопственикот")));
        as(stranger, put("/api/reports/{id}/resolve", id)).andExpect(status().isForbidden());
        as(stranger, put("/api/reports/{id}", id).contentType(MediaType.APPLICATION_JSON)
                .content("{\"size\": \"SMALL\", \"colors\": [\"црна\"]}"))
                .andExpect(status().isForbidden());

        // без најава: пријавата се гледа, но без телефон и email
        mvc.perform(get("/api/reports/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.contact.visible").value(false))
                .andExpect(jsonPath("$.contact.phone").doesNotExist());
        mvc.perform(get("/api/reports/mine")).andExpect(status().isUnauthorized());
    }

    @Test
    void differentSpeciesOrFarAwayDoNotMatch() throws Exception {
        String a = registerAndLogin("Lost");
        String b = registerAndLogin("Finder");
        // Струмица: изгубено куче; пронајдена мачка до него и пронајдено куче 20 km подалеку
        long lostId = createReport(a, "LOST", "DOG", 41.4378, 22.6427, null);
        createReport(b, "FOUND", "CAT", 41.4380, 22.6430, null);
        createReport(b, "FOUND", "DOG", 41.6178, 22.6427, null);

        // кога ќе заврши барањето за последната пријава, нема ниту едно поклопување
        verify(ai, timeout(5000).times(3)).embed(anyString());
        Thread.sleep(500);
        as(a, get("/api/reports/{id}/matches", lostId)).andExpect(jsonPath("$.length()").value(0));
        as(a, get("/api/notifications")).andExpect(jsonPath("$.length()").value(0));
    }

    private long createReport(String token, String type, String species, double lat, double lng, String name) throws Exception {
        String body = """
                {"type": "%s", "species": "%s", "name": %s, "breed": "мешанец", "size": "MEDIUM",
                 "colors": ["кафеава"], "features": ["црвен оков"], "description": "Тест пријава",
                 "lat": %s, "lng": %s, "eventDate": "%s"}
                """.formatted(type, species, name == null ? "null" : "\"" + name + "\"", lat, lng,
                Instant.now().minus(1, ChronoUnit.DAYS));
        String created = json(as(token, post("/api/reports").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()));
        return ((Number) JsonPath.read(created, "$.id")).longValue();
    }
}
