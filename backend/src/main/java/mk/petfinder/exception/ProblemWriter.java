package mk.petfinder.exception;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.nio.charset.StandardCharsets;

/**
 * 401 и 403 од Spring Security се случуваат пред контролерите, па GlobalExceptionHandler не ги гледа.
 * Овде ги пишуваме во истиот ProblemDetail формат, наместо празен одговор.
 */
@Component
@RequiredArgsConstructor
public class ProblemWriter {

    static final String LOGIN_REQUIRED = "Најавете се за да продолжите.";
    static final String SESSION_EXPIRED = "Сесијата истече или е невалидна. Најавете се повторно.";
    static final String FORBIDDEN = "Немате дозвола за ова.";

    private final ObjectMapper objectMapper;

    /** Без token: „најавете се“. Со token што не важи (истечен, изменет): „сесијата истече“. */
    public AuthenticationEntryPoint unauthorized() {
        return (request, response, ex) -> {
            boolean hadToken = request.getHeader(HttpHeaders.AUTHORIZATION) != null;
            write(request, response, HttpStatus.UNAUTHORIZED, hadToken ? SESSION_EXPIRED : LOGIN_REQUIRED);
        };
    }

    public AccessDeniedHandler forbidden() {
        return (request, response, ex) -> write(request, response, HttpStatus.FORBIDDEN, FORBIDDEN);
    }

    void write(HttpServletRequest request, HttpServletResponse response, HttpStatus status, String detail) throws IOException {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setInstance(URI.create(request.getRequestURI()));
        response.setStatus(status.value());
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        objectMapper.writeValue(response.getOutputStream(), problem);
    }
}
