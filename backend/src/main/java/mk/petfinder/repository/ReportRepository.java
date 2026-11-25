package mk.petfinder.repository;

import mk.petfinder.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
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

    // ---------- AI вектори и барање поклопувања ----------

    /** Векторот се праќа како текст "[0.012,-0.034,...]" и pgvector го претвора во vector(1536). */
    @Modifying
    @Query(value = "UPDATE reports SET embedding = CAST(:vec AS vector) WHERE id = :id", nativeQuery = true)
    int updateEmbedding(@Param("id") Long id, @Param("vec") String vec);

    @Query(value = "SELECT CAST(embedding AS text) FROM reports WHERE id = :id", nativeQuery = true)
    String findEmbeddingText(@Param("id") Long id);

    /** Кандидат за поклопување: растојание во метри и сличност на векторите (null без AI). */
    interface CandidateHit {
        Long getId();

        Double getDistance();

        Double getTextsim();
    }

    /**
     * Кандидати од спротивниот тип, ист вид, активни, од друг корисник, во радиус и во последните N дена.
     * Со вектор: подредени по косинусна сличност (pgvector &lt;=&gt;). Без вектор: по растојание.
     */
    @Query(value = """
            SELECT x.id AS id, x.distance AS distance, x.text_sim AS textsim
            FROM (
                SELECT r.id,
                       6371000 * acos(LEAST(1.0, GREATEST(-1.0,
                             cos(radians(:lat)) * cos(radians(r.lat)) * cos(radians(r.lng) - radians(:lng))
                           + sin(radians(:lat)) * sin(radians(r.lat))))) AS distance,
                       CASE WHEN CAST(:vec AS text) IS NULL OR r.embedding IS NULL THEN NULL
                            ELSE 1 - (r.embedding <=> CAST(:vec AS vector)) END AS text_sim
                FROM reports r
                WHERE r.type = :type
                  AND r.species = :species
                  AND r.status = 'ACTIVE'
                  AND r.user_id <> :userId
                  AND r.event_date > now() - make_interval(days => :maxDays)
            ) x
            WHERE x.distance <= :radiusM
            ORDER BY x.text_sim DESC NULLS LAST, x.distance ASC
            LIMIT 20
            """, nativeQuery = true)
    List<CandidateHit> findCandidates(@Param("lat") double lat,
                                      @Param("lng") double lng,
                                      @Param("type") String type,
                                      @Param("species") String species,
                                      @Param("userId") Long userId,
                                      @Param("maxDays") int maxDays,
                                      @Param("radiusM") double radiusM,
                                      @Param("vec") String vec);
}
