package mk.petfinder.service;

import lombok.RequiredArgsConstructor;
import mk.petfinder.dto.match.MatchResponse;
import mk.petfinder.exception.ApiException;
import mk.petfinder.model.Match;
import mk.petfinder.model.Report;
import mk.petfinder.model.enums.MatchStatus;
import mk.petfinder.repository.MatchRepository;
import mk.petfinder.repository.ReportRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Преглед и одлука за поклопувања (GET /api/reports/{id}/matches, PUT /api/matches/{id}). */
@Service
@RequiredArgsConstructor
public class MatchService {

    private final MatchRepository matches;
    private final ReportRepository reports;
    private final NotificationService notifications;

    /** Само сопственикот на пријавата ги гледа нејзините поклопувања (без одбиените). */
    @Transactional(readOnly = true)
    public List<MatchResponse> forReport(Long userId, Long reportId) {
        Report r = reports.findById(reportId).orElseThrow(() -> ApiException.notFound("Пријавата не постои"));
        if (!r.getUser().getId().equals(userId)) {
            throw ApiException.forbidden("Поклопувањата ги гледа само сопственикот на пријавата");
        }
        return matches.findForReport(reportId, MatchStatus.REJECTED).stream().map(MatchResponse::from).toList();
    }

    @Transactional
    public MatchResponse decide(Long userId, Long matchId, MatchStatus status) {
        if (status == MatchStatus.NEW) {
            throw ApiException.badRequest("Дозволено е само CONFIRMED или REJECTED");
        }
        Match m = matches.findById(matchId).orElseThrow(() -> ApiException.notFound("Поклопувањето не постои"));
        if (!m.involvesUser(userId)) {
            throw ApiException.forbidden("Ова поклопување не е ваше");
        }
        boolean newlyConfirmed = status == MatchStatus.CONFIRMED && m.getStatus() != MatchStatus.CONFIRMED;
        m.setStatus(status);
        if (newlyConfirmed) {
            notifications.notifyConfirmed(m, userId);
        }
        return MatchResponse.from(m);
    }
}
