package mk.petfinder.repository;

import mk.petfinder.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {

    /** Резултат од пребарувањето: id на пријавата и растојание во метри (null ако нема lat/lng). */
    interface ReportHit {
        Long getId();

        Double getDistance();
    }

    /**
     * Активни пријави за мапата со опционални филтри.
     * Растојание со Haversine формула (Земјата = сфера со радиус 6 371 km), без PostGIS.
     * Сите параметри може да бидат null; тогаш тој филтер не се применува.
     */
    @Query(value = """
            SELECT x.id AS id, x.distance AS distance
            FROM (
                SELECT r.id, r.event_date,
                       CASE WHEN CAST(:lat AS double precision) IS NULL OR CAST(:lng AS double precision) IS NULL THEN NULL
                            ELSE 6371000 * acos(LEAST(1.0, GREATEST(-1.0,
                                   cos(radians(CAST(:lat AS double precision))) * cos(radians(r.lat))
                                 * cos(radians(r.lng) - radians(CAST(:lng AS double precision)))
                                 + sin(radians(CAST(:lat AS double precision))) * sin(radians(r.lat)))))
                       END AS distance
                FROM reports r
                WHERE r.status = 'ACTIVE'
                  AND (CAST(:type AS text) IS NULL OR r.type = CAST(:type AS text))
                  AND (CAST(:species AS text) IS NULL OR r.species = CAST(:species AS text))
                  AND (CAST(:fromDate AS timestamptz) IS NULL OR r.event_date >= CAST(:fromDate AS timestamptz))
            ) x
            WHERE CAST(:radiusM AS double precision) IS NULL
               OR x.distance IS NULL
               OR x.distance <= CAST(:radiusM AS double precision)
            ORDER BY x.distance ASC NULLS LAST, x.event_date DESC, x.id DESC
            LIMIT 500
            """, nativeQuery = true)
    List<ReportHit> search(@Param("lat") Double lat,
                           @Param("lng") Double lng,
                           @Param("radiusM") Double radiusM,
                           @Param("type") String type,
                           @Param("species") String species,
                           @Param("fromDate") Instant fromDate);

    List<Report> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);
}
