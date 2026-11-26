package mk.petfinder.dto.ai;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/** Тело на POST /api/ai/describe: веќе качена слика (за „Регенерирај“ без повторно качување). */
public record DescribeRequest(
        @NotBlank(message = "Недостасува слика")
        @Pattern(regexp = "^/uploads/[A-Za-z0-9-]+\\.(jpg|png|webp)$", message = "Невалидна слика")
        String imageUrl
) {
}
