package mk.petfinder.dto.report;

import mk.petfinder.model.Report;
import mk.petfinder.model.enums.PetSize;
import mk.petfinder.model.enums.ReportStatus;
import mk.petfinder.model.enums.ReportType;
import mk.petfinder.model.enums.Species;

import java.time.Instant;

/**
 * Пријава како ја гледа frontend-от. Имињата на полињата се исти како во frontend/src/api/mock.js.
 * distanceM: метри од (lat, lng) во барањето, или null.
 * contact: само во детали; телефон и email се null ако корисникот не е најавен.
 */
public record ReportResponse(
        Long id,
        Long userId,
        ReportType type,
        Species species,
        String breed,
        String colors,
        PetSize size,
        String features,
        String description,
        String imageUrl,
        Double lat,
        Double lng,
        String address,
        Instant eventDate,
        ReportStatus status,
        Instant createdAt,
        Double distanceM,
        ContactInfo contact
) {

    public record ContactInfo(String name, String phone, String email, boolean visible) {
    }

    public static ReportResponse from(Report r, Double distanceM, ContactInfo contact) {
        return new ReportResponse(
                r.getId(), r.getUser().getId(), r.getType(), r.getSpecies(), r.getBreed(), r.getColors(),
                r.getSize(), r.getFeatures(), r.getDescription(), r.getImageUrl(), r.getLat(), r.getLng(),
                r.getAddress(), r.getEventDate(), r.getStatus(), r.getCreatedAt(),
                distanceM == null ? null : (double) Math.round(distanceM), contact);
    }
}
