package mk.petfinder.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import mk.petfinder.dto.match.MatchDecisionRequest;
import mk.petfinder.dto.match.MatchResponse;
import mk.petfinder.exception.ApiException;
import mk.petfinder.security.CurrentUser;
import mk.petfinder.service.MatchService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;

    /** Можни поклопувања за пријава (само сопственикот), најголем % прво. */
    @GetMapping("/api/reports/{reportId}/matches")
    public List<MatchResponse> forReport(@PathVariable Long reportId) {
        return matchService.forReport(currentUserId(), reportId);
    }

    /** { "status": "CONFIRMED" | "REJECTED" } — потврди или одбиј. */
    @PutMapping("/api/matches/{id}")
    public MatchResponse decide(@PathVariable Long id, @Valid @RequestBody MatchDecisionRequest request) {
        return matchService.decide(currentUserId(), id, request.status());
    }

    private static Long currentUserId() {
        return CurrentUser.id().orElseThrow(() -> ApiException.unauthorized("Не сте најавени"));
    }
}
