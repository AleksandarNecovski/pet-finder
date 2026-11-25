package mk.petfinder.controller;

import lombok.RequiredArgsConstructor;
import mk.petfinder.service.ImageStorageService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

/**
 * Прикачување слика без AI (копчето „Пополни рачно“).
 * Со AI се користи POST /api/ai/analyze, кој исто така ја зачувува сликата.
 */
@RestController
@RequestMapping("/api/images")
@RequiredArgsConstructor
public class ImageController {

    private final ImageStorageService storage;

    /** multipart поле „image“ → 201 { imageUrl: "/uploads/....jpg" } */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> upload(@RequestParam("image") MultipartFile image) {
        return Map.of("imageUrl", storage.store(image).url());
    }
}
