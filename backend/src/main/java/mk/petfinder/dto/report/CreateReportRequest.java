package mk.petfinder.dto.report;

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
 * Тело на POST /api/reports и PUT /api/reports/{id}.
 * imageUrl е вредноста што ја вратил /api/images или /api/ai/analyze.
 * colors и features се листи, исто како во одговорот од /api/ai/analyze.
 * eventDate е во ISO формат, пр. "2026-11-25T18:30:00Z" (во JS: new Date().toISOString()).
 */
public record CreateReportRequest(
        @NotNull(message = "Изберете дали е изгубено или пронајдено") ReportType type,

        @Size(max = 50, message = "Името може да има најмногу 50 знаци") String name,

        @NotNull(message = "Изберете вид") Species species,
        @Size(max = 100, message = "Расата е предолга") String breed,

        @Size(max = 8, message = "Најмногу 8 бои")
        List<@Size(max = 20, message = "Името на бојата е предолго") String> colors,

        PetSize size,

        @Size(max = 15, message = "Најмногу 15 особини")
        List<@Size(max = 100, message = "Особината е предолга") String> features,

        @Size(max = 2000, message = "Описот е предолг") String description,

        @Pattern(regexp = "^/uploads/[A-Za-z0-9-]+\\.(jpg|png|webp)$", message = "Невалидна слика")
        String imageUrl,

        @NotNull(message = "Изберете локација на мапата")
        @DecimalMin(value = "-90", message = "Невалидна локација") @DecimalMax(value = "90", message = "Невалидна локација")
        Double lat,

        @NotNull(message = "Изберете локација на мапата")
        @DecimalMin(value = "-180", message = "Невалидна локација") @DecimalMax(value = "180", message = "Невалидна локација")
        Double lng,

        @Size(max = 255, message = "Адресата е предолга") String address,

        @NotNull(message = "Внесете кога се случило")
        @PastOrPresent(message = "Датумот не може да биде во иднина")
        Instant eventDate
) {
}
