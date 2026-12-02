package mk.petfinder.exception;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import mk.petfinder.dto.auth.RegisterRequest;
import mk.petfinder.dto.match.MatchDecisionRequest;
import mk.petfinder.dto.report.CreateReportRequest;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.mock.http.MockHttpInputMessage;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** Пораките за грешки: погрешни вредности во JSON, лозинка, 401 без и со token. */
class ErrorHandlingTest {

    private final ObjectMapper mapper = new ObjectMapper().registerModule(new JavaTimeModule());
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void unknownSpeciesIsAnErrorOnThatField() {
        ProblemDetail p = unreadable(CreateReportRequest.class,
                "{\"type\":\"LOST\",\"species\":\"FISH\",\"lat\":42,\"lng\":21.4,\"eventDate\":\"2026-11-30\"}");
        assertThat(p.getDetail()).isEqualTo(GlobalExceptionHandler.CHECK_FIELDS);
        assertThat(errors(p)).containsEntry("species", "„FISH“ не е дозволена вредност. Дозволени: DOG, CAT, OTHER");
    }

    @Test
    void unknownSizeAndMatchStatusNameTheField() {
        assertThat(errors(unreadable(CreateReportRequest.class,
                "{\"type\":\"LOST\",\"species\":\"DOG\",\"size\":\"HUGE\",\"lat\":42,\"lng\":21.4,\"eventDate\":\"2026-11-30\"}")))
                .containsEntry("size", "„HUGE“ не е дозволена вредност. Дозволени: SMALL, MEDIUM, LARGE");
        assertThat(errors(unreadable(MatchDecisionRequest.class, "{\"status\":\"MAYBE\"}")))
                .containsEntry("status", "„MAYBE“ не е дозволена вредност. Дозволени: NEW, CONFIRMED, REJECTED");
    }

    @Test
    void wrongDateFormatShowsAnExample() {
        ProblemDetail p = unreadable(CreateReportRequest.class,
                "{\"type\":\"LOST\",\"species\":\"DOG\",\"lat\":42,\"lng\":21.4,\"eventDate\":\"30.11.2026\"}");
        assertThat(errors(p)).containsEntry("eventDate", GlobalExceptionHandler.DATE_EXAMPLE);
    }

    @Test
    void brokenJsonIsNotBlamedOnAField() {
        ProblemDetail p = unreadable(CreateReportRequest.class, "{bad json");
        assertThat(p.getDetail()).isEqualTo("Невалиден JSON");
        assertThat(p.getProperties()).isNull();
    }

    @Test
    void passwordTooShortAndTooLongHaveTheirOwnMessages() {
        assertThat(passwordErrors("kratka")).containsExactly("Лозинката мора да има најмалку 8 знаци");
        assertThat(passwordErrors("a".repeat(80))).containsExactly("Лозинката може да има најмногу 72 знаци");
        assertThat(passwordErrors("dobralozinka")).isEmpty();
    }

    @Test
    void unauthorizedWithoutTokenAsksToLogIn() throws Exception {
        MockHttpServletResponse res = new MockHttpServletResponse();
        new ProblemWriter(mapper).unauthorized().commence(request(null), res, null);

        assertThat(res.getStatus()).isEqualTo(401);
        assertThat(res.getContentType()).startsWith("application/problem+json");
        Map<?, ?> body = mapper.readValue(res.getContentAsByteArray(), Map.class);
        assertThat(body.get("detail")).isEqualTo(ProblemWriter.LOGIN_REQUIRED);
        assertThat(body.get("instance")).isEqualTo("/api/notifications");
    }

    @Test
    void unauthorizedWithABadTokenSaysTheSessionExpired() throws Exception {
        MockHttpServletResponse res = new MockHttpServletResponse();
        new ProblemWriter(mapper).unauthorized().commence(request("Bearer abc.def.ghi"), res, null);

        assertThat(res.getStatus()).isEqualTo(401);
        assertThat(mapper.readValue(res.getContentAsByteArray(), Map.class).get("detail"))
                .isEqualTo(ProblemWriter.SESSION_EXPIRED);
    }

    private ProblemDetail unreadable(Class<?> type, String json) {
        try {
            mapper.readValue(json, type);
        } catch (Exception e) {
            var input = new MockHttpInputMessage(json.getBytes());
            return GlobalExceptionHandler.unreadableBody(new HttpMessageNotReadableException(e.getMessage(), e, input));
        }
        throw new AssertionError("JSON-от требаше да не може да се прочита: " + json);
    }

    @SuppressWarnings("unchecked")
    private static Map<String, String> errors(ProblemDetail p) {
        assertThat(p.getProperties()).containsKey("errors");
        return (Map<String, String>) p.getProperties().get("errors");
    }

    private java.util.List<String> passwordErrors(String password) {
        return validator.validate(new RegisterRequest("Ана", "ana@example.com", password, null)).stream()
                .filter(v -> v.getPropertyPath().toString().equals("password"))
                .map(v -> v.getMessage())
                .toList();
    }

    private static MockHttpServletRequest request(String authorization) {
        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/notifications");
        if (authorization != null) req.addHeader(HttpHeaders.AUTHORIZATION, authorization);
        return req;
    }
}
