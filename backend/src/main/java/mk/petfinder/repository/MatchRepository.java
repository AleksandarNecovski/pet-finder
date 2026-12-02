package mk.petfinder.repository;

import mk.petfinder.model.Match;
import mk.petfinder.model.enums.MatchStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MatchRepository extends JpaRepository<Match, Long> {

    boolean existsByLostReportIdAndFoundReportId(Long lostReportId, Long foundReportId);

    /**
     * Ново поклопување, само ако го нема. Двете пријави може да се зачуваат речиси истовремено,
     * па барањето во позадина за двете оди паралелно и двете би го нашле истиот пар.
     * Со ON CONFLICT втората трансакција чека на првата и не внесува ништо (празно → без известување),
     * наместо грешка за UNIQUE и двојни email-ови.
     */
    @Query(value = """
            INSERT INTO matches (lost_report_id, found_report_id, score, distance_m, status, created_at)
            VALUES (:lostId, :foundId, :score, :distanceM, 'NEW', now())
            ON CONFLICT (lost_report_id, found_report_id) DO NOTHING
            RETURNING id
            """, nativeQuery = true)
    Optional<Long> insertIfAbsent(@Param("lostId") Long lostId, @Param("foundId") Long foundId,
                                  @Param("score") double score, @Param("distanceM") double distanceM);

    /** Број на поклопувања со даден статус по пријава, за сите пријави на корисникот (за „Мои пријави“). */
    interface ReportMatchCount {
        Long getReportId();

        Long getCount();
    }

    @Query(value = """
            SELECT r.id AS reportId, COUNT(m.id) AS count
            FROM reports r
            JOIN matches m ON m.lost_report_id = r.id OR m.found_report_id = r.id
            WHERE r.user_id = :userId AND m.status = :status
            GROUP BY r.id
            """, nativeQuery = true)
    List<ReportMatchCount> countByReportForUser(@Param("userId") Long userId, @Param("status") String status);

    @Query("SELECT COUNT(m) FROM Match m WHERE (m.lostReport.id = :reportId OR m.foundReport.id = :reportId) AND m.status = :status")
    long countForReport(@Param("reportId") Long reportId, @Param("status") MatchStatus status);

    /** Поклопувања за една пријава (како изгубена или како пронајдена), без одбиените, најдобри прво. */
    @Query("""
            SELECT m FROM Match m
            WHERE (m.lostReport.id = :reportId OR m.foundReport.id = :reportId)
              AND m.status <> :excluded
            ORDER BY m.score DESC, m.createdAt DESC
            """)
    List<Match> findForReport(@Param("reportId") Long reportId, @Param("excluded") MatchStatus excluded);
}
