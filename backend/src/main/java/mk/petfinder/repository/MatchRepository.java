package mk.petfinder.repository;

import mk.petfinder.model.Match;
import mk.petfinder.model.enums.MatchStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MatchRepository extends JpaRepository<Match, Long> {

    boolean existsByLostReportIdAndFoundReportId(Long lostReportId, Long foundReportId);

    /** Поклопувања за една пријава (како изгубена или како пронајдена), без одбиените, најдобри прво. */
    @Query("""
            SELECT m FROM Match m
            WHERE (m.lostReport.id = :reportId OR m.foundReport.id = :reportId)
              AND m.status <> :excluded
            ORDER BY m.score DESC, m.createdAt DESC
            """)
    List<Match> findForReport(@Param("reportId") Long reportId, @Param("excluded") MatchStatus excluded);
}
