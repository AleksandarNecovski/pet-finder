package mk.petfinder.dto.report;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;

import java.io.IOException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;

/**
 * eventDate може да се прати на повеќе начини:
 * - "2026-11-26T17:30:00Z" или "2026-11-26T18:30:00+01:00"  (точен момент)
 * - "2026-11-26T18:30"                                       (локално време во Скопје, од datetime-local поле)
 * - "2026-11-26"                                             (само датум, почеток на денот во Скопје)
 */
public class FlexibleInstantDeserializer extends JsonDeserializer<Instant> {

    static final ZoneId SKOPJE = ZoneId.of("Europe/Skopje");

    @Override
    public Instant deserialize(JsonParser p, DeserializationContext ctx) throws IOException {
        String text = p.getValueAsString();
        if (text == null || text.isBlank()) {
            return null;
        }
        Instant parsed = parse(text.trim());
        if (parsed == null) {
            return (Instant) ctx.handleWeirdStringValue(Instant.class, text,
                    "Датумот треба да биде пр. 2026-11-26T18:30");
        }
        return parsed;
    }

    static Instant parse(String text) {
        try {
            return OffsetDateTime.parse(text).toInstant();          // со Z или +01:00
        } catch (DateTimeParseException ignored) {
            // пробај без зона
        }
        try {
            return LocalDateTime.parse(text).atZone(SKOPJE).toInstant();
        } catch (DateTimeParseException ignored) {
            // пробај само датум
        }
        try {
            return LocalDate.parse(text).atStartOfDay(SKOPJE).toInstant();
        } catch (DateTimeParseException ignored) {
            return null;
        }
    }
}
