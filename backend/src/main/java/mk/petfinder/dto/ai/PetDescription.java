package mk.petfinder.dto.ai;

import java.util.List;

/** Што враќа vision моделот за сликата (Spring AI сам го парсира JSON-от во овој record). */
public record PetDescription(
        String species,
        String breed,
        List<String> colors,
        String size,
        List<String> features,
        String summary
) {
}
