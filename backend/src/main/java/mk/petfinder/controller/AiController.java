package mk.petfinder.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import mk.petfinder.dto.ai.AnalyzeResponse;
import mk.petfinder.dto.ai.DescribeRequest;
import mk.petfinder.dto.ai.PetDescription;
import mk.petfinder.model.enums.PetSize;
import mk.petfinder.model.enums.Species;
import mk.petfinder.service.AiService;
import mk.petfinder.service.ImageStorageService;
import mk.petfinder.service.ImageStorageService.StoredImage;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private static final Map<String, Species> SPECIES_ALIASES = Map.of(
            "КУЧЕ", Species.DOG, "МАЧКА", Species.CAT, "DOG", Species.DOG, "CAT", Species.CAT);
    private static final Map<String, PetSize> SIZE_ALIASES = Map.of(
            "МАЛО", PetSize.SMALL, "СРЕДНО", PetSize.MEDIUM, "ГОЛЕМО", PetSize.LARGE,
            "SMALL", PetSize.SMALL, "MEDIUM", PetSize.MEDIUM, "LARGE", PetSize.LARGE);

    private final ImageStorageService storage;
    private final AiService ai;

    /**
     * multipart поле „image“. Сликата секогаш се зачувува (imageUrl), па AI ја опишува.
     * Секогаш 200: ако AI не успее, analyzed=false и корисникот пополнува рачно (сликата останува).
     */
    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public AnalyzeResponse analyze(@RequestParam("image") MultipartFile image) {
        return describe(storage.store(image));
    }

    /** „Регенерирај“: повторна AI анализа на веќе качена слика, без ново качување. { "imageUrl": "/uploads/..." } */
    @PostMapping("/describe")
    public AnalyzeResponse describeExisting(@Valid @RequestBody DescribeRequest request) {
        return describe(storage.load(request.imageUrl()));
    }

    private AnalyzeResponse describe(StoredImage stored) {
        if (!ai.isEnabled()) {
            return AnalyzeResponse.notAnalyzed(stored.url(), "AI анализата не е достапна. Пополнете ги полињата рачно.");
        }
        try {
            PetDescription d = ai.describe(new FileSystemResource(stored.path()), stored.mimeType());
            return new AnalyzeResponse(stored.url(), true,
                    SPECIES_ALIASES.getOrDefault(upper(d.species()), Species.OTHER),
                    d.breed(),
                    d.colors() == null ? List.of() : d.colors(),
                    SIZE_ALIASES.get(upper(d.size())),
                    d.features() == null ? List.of() : d.features(),
                    d.summary(),
                    null);
        } catch (RuntimeException e) {
            log.warn("AI анализата не успеа: {}", e.getMessage());
            return AnalyzeResponse.notAnalyzed(stored.url(), "AI не успеа да ја анализира сликата. Пополнете рачно.");
        }
    }

    private static String upper(String s) {
        return s == null ? "" : s.trim().toUpperCase(Locale.ROOT);
    }
}
