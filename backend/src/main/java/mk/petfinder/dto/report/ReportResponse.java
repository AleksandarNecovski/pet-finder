package mk.petfinder.dto.report;

import mk.petfinder.model.Report;
import mk.petfinder.model.TextList;
import mk.petfinder.model.enums.PetSize;
import mk.petfinder.model.enums.ReportStatus;
import mk.petfinder.model.enums.ReportType;
import mk.petfinder.model.enums.Species;

import java.time.Instant;
import java.util.List;

/**
 * Пријава како ја гледа frontend-от. Имињата на полињата се исти како во frontend/src/api/mock.js.
 * name: име на миленикот или null (пронајдените обично немаат име).
 * colors, features: листи, пр. ["бела", "кафеава"].
 * distanceM: метри од (lat, lng) во барањето, или null.
 * contact: само во детали; телефон и email се null ако корисникот не е најавен.
 * newMatchCount: само во „Мои пријави“, број на поклопувања со статус NEW (0 за решени); инаку null.
 */
public record ReportResponse(
        Long id,
        Long userId,
        ReportType type,
        String name,
        Species species,
        String breed,
        List<String> colors,
        PetSize size,
        List<String> features,
        String description,
        String notes,
        String imageUrl,
        Double lat,
        Double lng,
        String address,
        Instant eventDate,
        ReportStatus status,
        Instant createdAt,
        Double distanceM,
        ContactInfo contact,
        Integer newMatchCount
) {

    public record ContactInfo(String name, String phone, String email, boolean visible) {
    }

    public static ReportResponse from(Report r, Double distanceM, ContactInfo contact) {
        return from(r, distanceM, contact, null);
    }

    public static ReportResponse from(Report r, Double distanceM, ContactInfo contact, Integer newMatchCount) {
        return new ReportResponse(
                r.getId(), r.getUser().getId(), r.getType(), r.getName(), r.getSpecies(), r.getBreed(),
                TextList.split(r.getColors()), r.getSize(), TextList.split(r.getFeatures()),
                r.getDescription(), r.getNotes(), r.getImageUrl(), r.getLat(), r.getLng(),
                r.getAddress(), r.getEventDate(), r.getStatus(), r.getCreatedAt(),
                distanceM == null ? null : (double) Math.round(distanceM), contact, newMatchCount);
    }
}
