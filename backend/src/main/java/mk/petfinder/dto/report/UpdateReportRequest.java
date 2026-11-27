package mk.petfinder.dto.report;

import jakarta.validation.constraints.Size;
import mk.petfinder.model.enums.PetSize;

import java.util.List;

/**
 * Тело на PUT /api/reports/{id} („Уреди“ во „Мои пријави“).
 * Само описните полиња; ограничувањата се исти како во CreateReportRequest.
 * Типот, видот, локацијата, датумот и сликата не се менуваат: поклопувањето зависи од нив.
 * Празни текстови стануваат null, празна листа ги брише боите / особините.
 */
public record UpdateReportRequest(
        @Size(max = 40, message = "Името може да има најмногу 40 знаци") String name,

        @Size(max = 60, message = "Расата може да има најмногу 60 знаци") String breed,

        PetSize size,

        @Size(max = 8, message = "Најмногу 8 бои")
        List<@Size(max = 20, message = "Името на бојата е предолго") String> colors,

        @Size(max = 8, message = "Најмногу 8 особини")
        List<@Size(max = 60, message = "Особината може да има најмногу 60 знаци") String> features,

        @Size(max = 1000, message = "Описот може да има најмногу 1000 знаци") String description,

        @Size(max = 500, message = "Дополнителните информации може да имаат најмногу 500 знаци") String notes
) {
}
