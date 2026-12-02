package mk.petfinder.exception;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonMappingException;
import com.fasterxml.jackson.databind.exc.InvalidFormatException;
import com.fasterxml.jackson.databind.exc.MismatchedInputException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.time.Instant;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Сите грешки во ист формат (ProblemDetail):
 * { "status": 400, "title": "Bad Request", "detail": "...", "errors": { "password": "..." } }
 * „errors“ постои само кај грешки во формата, по име на поле. Frontend-от ја прикажува првата.
 * 401 и 403 од Spring Security ги пишува ProblemWriter, во истиот формат.
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    static final String CHECK_FIELDS = "Проверете ги полињата во формата";
    static final String SERVER_ERROR = "Нешто тргна наопаку на серверот. Обидете се повторно.";
    static final String DATE_EXAMPLE = "Невалиден датум. Пример: 2026-11-26T18:30 или 2026-11-26";

    @ExceptionHandler(ApiException.class)
    ProblemDetail handleApi(ApiException ex) {
        return ProblemDetail.forStatusAndDetail(ex.getStatus(), ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    ProblemDetail handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        String allowed = allowedValues(ex.getRequiredType());
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                "Невалидна вредност за параметарот „" + ex.getName() + "“" + (allowed == null ? "" : ". Дозволени: " + allowed));
    }

    /** Базата одбила запис (CHECK од V5, UNIQUE, NOT NULL). Валидацијата ова треба да го фати порано. */
    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail handleDataIntegrity(DataIntegrityViolationException ex) {
        log.warn("Базата одби запис: {}", ex.getMostSpecificCause().getMessage());
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "Податоците не може да се зачуваат: некоја вредност не е дозволена или веќе постои.");
    }

    /** Сè што не е предвидено: 500 со општа порака, а деталите (stack trace) само во логот, не кон корисникот. */
    @ExceptionHandler(Exception.class)
    ProblemDetail handleUnexpected(Exception ex) {
        log.error("Неочекувана грешка", ex);
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, SERVER_ERROR);
    }

    @Override
    protected ResponseEntity<Object> handleMaxUploadSizeExceededException(@NonNull MaxUploadSizeExceededException ex,
                                                                          @NonNull HttpHeaders headers,
                                                                          @NonNull HttpStatusCode status,
                                                                          @NonNull WebRequest request) {
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                .body(ProblemDetail.forStatusAndDetail(HttpStatus.PAYLOAD_TOO_LARGE, "Сликата е преголема (најмногу 8 MB)"));
    }

    /**
     * Телото не може да се прочита. Ако знаеме кое поле е погрешно (пр. species: "FISH",
     * eventDate: "30.11.2026"), враќаме грешка за тоа поле, исто како кај валидацијата.
     */
    @Override
    protected ResponseEntity<Object> handleHttpMessageNotReadable(@NonNull HttpMessageNotReadableException ex,
                                                                  @NonNull HttpHeaders headers,
                                                                  @NonNull HttpStatusCode status,
                                                                  @NonNull WebRequest request) {
        return ResponseEntity.badRequest().body(unreadableBody(ex));
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(@NonNull MethodArgumentNotValidException ex,
                                                                  @NonNull HttpHeaders headers,
                                                                  @NonNull HttpStatusCode status,
                                                                  @NonNull WebRequest request) {
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(fe -> errors.putIfAbsent(fe.getField(), fe.getDefaultMessage()));
        return ResponseEntity.badRequest().body(fieldErrors(errors));
    }

    /** Останатите грешки што ги фаќа Spring (404, 405, 415, параметар што недостасува) на македонски. */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(@NonNull Exception ex, @Nullable Object body,
                                                             @NonNull HttpHeaders headers,
                                                             @NonNull HttpStatusCode statusCode,
                                                             @NonNull WebRequest request) {
        ResponseEntity<Object> response = super.handleExceptionInternal(ex, body, headers, statusCode, request);
        String detail = switch (ex) {
            case NoResourceFoundException e -> "Адресата не постои";
            case HttpRequestMethodNotSupportedException e -> "Методот " + e.getMethod() + " не е дозволен за оваа адреса";
            case HttpMediaTypeNotSupportedException e -> "Телото треба да биде JSON (Content-Type: application/json)";
            case MissingServletRequestParameterException e -> "Недостасува параметарот „" + e.getParameterName() + "“";
            case MissingServletRequestPartException e -> "Недостасува делот „" + e.getRequestPartName() + "“";
            default -> null;
        };
        if (detail != null && response != null && response.getBody() instanceof ProblemDetail problem) {
            problem.setDetail(detail);
        }
        return response;
    }

    static ProblemDetail unreadableBody(HttpMessageNotReadableException ex) {
        if (ex.getCause() instanceof MismatchedInputException mie) {
            String field = fieldName(mie.getPath());
            if (field != null) {
                return fieldErrors(Map.of(field, invalidValueMessage(mie)));
            }
        }
        boolean badJson = ex.getCause() instanceof JsonProcessingException && !(ex.getCause() instanceof JsonMappingException);
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                badJson ? "Невалиден JSON" : "Телото на барањето не може да се прочита");
    }

    private static String invalidValueMessage(MismatchedInputException ex) {
        Class<?> target = ex.getTargetType();
        if (target == Instant.class) {
            return DATE_EXAMPLE;
        }
        String allowed = allowedValues(target);
        if (allowed != null) {
            String value = ex instanceof InvalidFormatException ife ? "„" + ife.getValue() + "“ не е дозволена вредност. " : "";
            return value + "Дозволени: " + allowed;
        }
        return "Невалидна вредност";
    }

    /** „DOG, CAT, OTHER“ за enum, null за други типови. */
    private static String allowedValues(Class<?> type) {
        if (type == null || !type.isEnum()) return null;
        return Arrays.stream(type.getEnumConstants()).map(Object::toString).collect(Collectors.joining(", "));
    }

    /** Името на полето од JSON патеката: colors[2] → „colors“, contact.email → „email“. */
    private static String fieldName(List<JsonMappingException.Reference> path) {
        for (int i = path.size() - 1; i >= 0; i--) {
            String name = path.get(i).getFieldName();
            if (name != null) return name;
        }
        return null;
    }

    private static ProblemDetail fieldErrors(Map<String, String> errors) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, CHECK_FIELDS);
        problem.setProperty("errors", errors);
        return problem;
    }
}
