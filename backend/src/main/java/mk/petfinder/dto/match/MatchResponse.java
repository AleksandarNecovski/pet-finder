package mk.petfinder.dto.match;

import mk.petfinder.dto.report.ReportResponse;
import mk.petfinder.model.Match;
import mk.petfinder.model.Report;
import mk.petfinder.model.enums.MatchStatus;

import java.time.Instant;

/**
 * Поклопување за екранот „две слики една до друга“.
 * Полињата од mock.js (lostReportId, foundReportId, score, distanceM, status, createdAt) + двете пријави,
 * со контакт од другата страна (корисникот е најавен и е дел од поклопувањето).
 */
public record MatchResponse(
        Long id,
        Long lostReportId,
        Long foundReportId,
        double score,
        double distanceM,
        MatchStatus status,
        Instant createdAt,
        ReportResponse lostReport,
        ReportResponse foundReport
) {

    public static MatchResponse from(Match m) {
        return new MatchResponse(m.getId(), m.getLostReport().getId(), m.getFoundReport().getId(),
                m.getScore(), m.getDistanceM(), m.getStatus(), m.getCreatedAt(),
                withContact(m.getLostReport()), withContact(m.getFoundReport()));
    }

    private static ReportResponse withContact(Report r) {
        var owner = r.getUser();
        return ReportResponse.from(r, null,
                new ReportResponse.ContactInfo(owner.getName(), owner.getPhone(), owner.getEmail(), true));
    }
}
