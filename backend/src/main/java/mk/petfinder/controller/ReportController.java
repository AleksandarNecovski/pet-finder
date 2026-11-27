package mk.petfinder.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import mk.petfinder.dto.report.CreateReportRequest;
import mk.petfinder.dto.report.ReportResponse;
import mk.petfinder.dto.report.UpdateReportRequest;
import mk.petfinder.exception.ApiException;
import mk.petfinder.model.enums.ReportType;
import mk.petfinder.model.enums.Species;
import mk.petfinder.security.CurrentUser;
import mk.petfinder.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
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

    /** Нова пријава (бара најава). 201 → пријавата; поклопувањата се бараат во позадина. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReportResponse create(@Valid @RequestBody CreateReportRequest request) {
        return reportService.create(currentUserId(), request);
    }

    /** Пријавите на најавениот корисник. Мора да е пред /{id}. */
    @GetMapping("/mine")
    public List<ReportResponse> mine() {
        return reportService.mine(currentUserId());
    }

    @GetMapping("/{id}")
    public ReportResponse get(@PathVariable Long id) {
        return reportService.get(id);
    }

    /** „Миленичето е пронајдено“ → status RESOLVED. Само сопственикот (инаку 403). */
    @PutMapping("/{id}/resolve")
    public ReportResponse resolve(@PathVariable Long id) {
        return reportService.resolve(currentUserId(), id);
    }

    /** „Уреди“: само описните полиња. Само сопственикот (403), само активни (409). */
    @PutMapping("/{id}")
    public ReportResponse update(@PathVariable Long id, @Valid @RequestBody UpdateReportRequest request) {
        return reportService.update(currentUserId(), id, request);
    }

    private static Long currentUserId() {
        return CurrentUser.id().orElseThrow(() -> ApiException.unauthorized("Не сте најавени"));
    }
}
