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

/**
 * Тело на POST /api/reports. imageUrl е вредноста што ја вратил /api/images или /api/ai/analyze.
 * eventDate е во ISO формат, пр. "2026-11-25T18:30:00Z" (во JS: new Date().toISOString()).
 */
public record CreateReportRequest(
        @NotNull(message = "Изберете дали е изгубено или пронајдено") ReportType type,
        @NotNull(message = "Изберете вид") Species species,
        @Size(max = 100, message = "Расата е предолга") String breed,
        @Size(max = 255, message = "Боите се предолги") String colors,
        PetSize size,
        @Size(max = 2000, message = "Особините се предолги") String features,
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
