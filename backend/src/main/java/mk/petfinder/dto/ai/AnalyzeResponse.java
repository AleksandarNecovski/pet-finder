package mk.petfinder.dto.ai;

import mk.petfinder.model.enums.PetSize;
import mk.petfinder.model.enums.Species;

import java.util.List;

/**
 * Одговор на POST /api/ai/analyze и POST /api/ai/describe. Секогаш HTTP 200.
 * imageUrl: сликата е зачувана (и без AI може да се користи во пријавата).
 * analyzed=false: AI не успеал или не е поставен; полињата се null/празни, а message објаснува.
 * description: една реченица опис (оди во полето „Опис“ во формата).
 */
public record AnalyzeResponse(
        String imageUrl,
        boolean analyzed,
        Species species,
        String breed,
        List<String> colors,
        PetSize size,
        List<String> features,
        String description,
        String message
) {

    public static AnalyzeResponse notAnalyzed(String imageUrl, String message) {
        return new AnalyzeResponse(imageUrl, false, null, null, List.of(), null, List.of(), null, message);
    }
}
