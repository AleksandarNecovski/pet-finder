package mk.petfinder.dto.ai;

import mk.petfinder.model.enums.PetSize;
import mk.petfinder.model.enums.Species;

import java.util.List;

/**
 * Одговор на POST /api/ai/analyze.
 * imageUrl секогаш постои (сликата е зачувана). analyzed=false значи AI не успеал или не е поставен:
 * тогаш полињата се null, а message објаснува; корисникот пополнува рачно.
 */
public record AnalyzeResponse(
        String imageUrl,
        boolean analyzed,
        Species species,
        String breed,
        List<String> colors,
        PetSize size,
        List<String> features,
        String summary,
        String message
) {

    public static AnalyzeResponse notAnalyzed(String imageUrl, String message) {
        return new AnalyzeResponse(imageUrl, false, null, null, List.of(), null, List.of(), null, message);
    }
}
