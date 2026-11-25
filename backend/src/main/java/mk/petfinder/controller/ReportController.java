package mk.petfinder.controller;

import lombok.RequiredArgsConstructor;
import mk.petfinder.dto.report.ReportResponse;
import mk.petfinder.exception.ApiException;
import mk.petfinder.model.enums.ReportType;
import mk.petfinder.model.enums.Species;
import mk.petfinder.security.CurrentUser;
import mk.petfinder.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    /**
     * GET /api/reports?lat=41.99&lng=21.43&radiusKm=5&type=LOST&species=DOG&from=2026-11-01
     * Сите параметри се опционални. type и species може и со мали букви (lost, dog).
     */
    @GetMapping
    public List<ReportResponse> search(@RequestParam(required = false) Double lat,
                                       @RequestParam(required = false) Double lng,
                                       @RequestParam(required = false) Double radiusKm,
                                       @RequestParam(required = false) ReportType type,
                                       @RequestParam(required = false) Species species,
                                       @RequestParam(required = false)
                                       @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from) {
        return reportService.search(lat, lng, radiusKm, type, species, from);
    }

    /** Пријавите на најавениот корисник. Мора да е пред /{id}. */
    @GetMapping("/mine")
    public List<ReportResponse> mine() {
        Long userId = CurrentUser.id().orElseThrow(() -> ApiException.unauthorized("Не сте најавени"));
        return reportService.mine(userId);
    }

    @GetMapping("/{id}")
    public ReportResponse get(@PathVariable Long id) {
        return reportService.get(id);
    }
}
