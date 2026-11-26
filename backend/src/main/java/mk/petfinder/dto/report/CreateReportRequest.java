package mk.petfinder.dto.report;

import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import mk.petfinder.model.enums.PetSize;
import mk.petfinder.model.enums.ReportType;
import mk.petfinder.model.enums.Species;

import java.time.Instant;
import java.util.List;

/**
 * Тело на POST /api/reports и PUT /api/reports/{id}. Опционалните полиња може да бидат null.
 * imageUrl е вредноста што ја вратил /api/images или /api/ai/analyze (може и null, без слика).
 * colors и features се листи, исто како во одговорот од /api/ai/analyze.
 * eventDate: "2026-11-26T18:30" (локално време во Скопје), "2026-11-26T17:30:00Z" или "2026-11-26".
 * Ограничувањата се договорени со frontend-от.
 */
public record CreateReportRequest(
        @NotNull(message = "Изберете дали е изгубено или пронајдено") ReportType type,

        @Size(max = 40, message = "Името може да има најмногу 40 знаци") String name,

        @NotNull(message = "Изберете вид") Species species,

        @Size(max = 60, message = "Расата може да има најмногу 60 знаци") String breed,

        PetSize size,

        @Size(max = 8, message = "Најмногу 8 бои")
        List<@Size(max = 20, message = "Името на бојата е предолго") String> colors,

        @Size(max = 8, message = "Најмногу 8 особини")
        List<@Size(max = 60, message = "Особината може да има најмногу 60 знаци") String> features,

        @Size(max = 1000, message = "Описот може да има најмногу 1000 знаци") String description,

        @Size(max = 500, message = "Дополнителните информации може да имаат најмногу 500 знаци") String notes,

        @Pattern(regexp = "^/uploads/[A-Za-z0-9-]+\\.(jpg|png|webp)$", message = "Невалидна слика")
        String imageUrl,

        @NotNull(message = "Изберете локација на мапата")
        @DecimalMin(value = "-90", message = "Невалидна локација") @DecimalMax(value = "90", message = "Невалидна локација")
        Double lat,

        @NotNull(message = "Изберете локација на мапата")
        @DecimalMin(value = "-180", message = "Невалидна локација") @DecimalMax(value = "180", message = "Невалидна локација")
        Double lng,

        @Size(max = 120, message = "Адресата може да има најмногу 120 знаци") String address,

        @NotNull(message = "Внесете кога се случило")
        @PastOrPresent(message = "Датумот не може да биде во иднина")
        @JsonDeserialize(using = FlexibleInstantDeserializer.class)
        Instant eventDate
) {
}
