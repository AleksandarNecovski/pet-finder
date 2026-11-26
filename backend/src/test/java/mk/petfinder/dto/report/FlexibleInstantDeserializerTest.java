package mk.petfinder.dto.report;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class FlexibleInstantDeserializerTest {

    @Test
    void localDateTimeIsSkopjeTime() {
        // 26 ноември: Скопје е UTC+1
        assertThat(FlexibleInstantDeserializer.parse("2026-11-26T18:30")).isEqualTo(Instant.parse("2026-11-26T17:30:00Z"));
    }

    @Test
    void summerTimeIsHandled() {
        // јули: Скопје е UTC+2
        assertThat(FlexibleInstantDeserializer.parse("2026-07-01T12:00")).isEqualTo(Instant.parse("2026-07-01T10:00:00Z"));
    }

    @Test
    void isoInstantAndOffsetStillWork() {
        assertThat(FlexibleInstantDeserializer.parse("2026-11-26T17:30:00Z")).isEqualTo(Instant.parse("2026-11-26T17:30:00Z"));
        assertThat(FlexibleInstantDeserializer.parse("2026-11-26T18:30:00+01:00")).isEqualTo(Instant.parse("2026-11-26T17:30:00Z"));
    }

    @Test
    void dateOnlyIsStartOfDayInSkopje() {
        assertThat(FlexibleInstantDeserializer.parse("2026-11-26")).isEqualTo(Instant.parse("2026-11-25T23:00:00Z"));
    }

    @Test
    void garbageIsNull() {
        assertThat(FlexibleInstantDeserializer.parse("26.11.2026")).isNull();
    }
}
