package mk.petfinder.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import mk.petfinder.model.Match;
import mk.petfinder.model.Report;
import mk.petfinder.model.enums.MatchStatus;
import mk.petfinder.model.enums.PetSize;
import mk.petfinder.model.enums.ReportStatus;
import mk.petfinder.model.enums.ReportType;
import mk.petfinder.model.enums.Species;
import mk.petfinder.repository.MatchRepository;
import mk.petfinder.repository.ReportRepository;
import mk.petfinder.repository.ReportRepository.CandidateHit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Барање поклопувања за нова пријава (дел 7 од README-то):
 * score = 0.6 · сличност_на_опис + 0.25 · (1 − d / радиус) + 0.15 · (1 − денови / maxDays)
 * Сличност: косинусна сличност на AI векторите; без AI, преклоп на зборови (раса, бои, особини, големина).
 * score ≥ праг (0.70) → нов Match + известувања до двајцата корисници.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MatchingService {

    private static final Set<String> STOP_WORDS = Set.of("без", "со", "на", "кај", "од", "и", "или", "многу", "има", "нема");

    private final ReportRepository reports;
    private final MatchRepository matches;
    private final NotificationService notifications;
    private final MatchingProperties props;

    /** Текст од кој се прави AI векторот, пр. „куче, бигл, бела, кафеава, средно, црвен оков“. */
    @Transactional(readOnly = true)
    public String embeddingText(Long reportId) {
        Report r = reports.findById(reportId).orElseThrow();
        return Stream.of(speciesWord(r.getSpecies()), r.getBreed(), r.getColors(), sizeWord(r.getSize()),
                        r.getFeatures(), r.getDescription())
                .filter(s -> s != null && !s.isBlank())
                .collect(Collectors.joining(", "));
    }

    @Transactional
    public void saveEmbedding(Long reportId, float[] vector) {
        reports.updateEmbedding(reportId, toVectorLiteral(vector));
    }

    /** Ги наоѓа и запишува новите поклопувања; враќа колку се создадени. */
    @Transactional
    public int findMatches(Long reportId) {
        Report report = reports.findById(reportId).orElse(null);
        if (report == null || report.getStatus() != ReportStatus.ACTIVE) {
            return 0;
        }
        String vec = reports.findEmbeddingText(reportId);
        List<CandidateHit> hits = reports.findCandidates(report.getLat(), report.getLng(),
                report.getType().opposite().name(), report.getSpecies().name(),
                report.getUser().getId(), props.maxDays(), props.radiusM(), vec);

        int created = 0;
        for (CandidateHit hit : hits) {
            Report other = reports.findById(hit.getId()).orElse(null);
            if (other == null) continue;

            double textSim = hit.getTextsim() != null ? hit.getTextsim() : keywordSimilarity(report, other);
            double distance = hit.getDistance();
            double days = Math.abs(Duration.between(report.getEventDate(), other.getEventDate()).toHours()) / 24.0;
            double score = score(textSim, distance, days);
            log.debug("Кандидат {} ↔ {}: sim={} d={}m days={} score={}", reportId, other.getId(), textSim, distance, days, score);
            if (score < props.threshold()) continue;

            Report lost = report.getType() == ReportType.LOST ? report : other;
            Report found = report.getType() == ReportType.FOUND ? report : other;
            if (matches.existsByLostReportIdAndFoundReportId(lost.getId(), found.getId())) continue;

            Match m = new Match();
            m.setLostReport(lost);
            m.setFoundReport(found);
            m.setScore(Math.round(score * 100) / 100.0);
            m.setDistanceM((double) Math.round(distance));
            m.setStatus(MatchStatus.NEW);
            matches.save(m);
            notifications.notifyNewMatch(m);
            created++;
        }
        log.info("Пријава {}: {} кандидати, {} нови поклопувања", reportId, hits.size(), created);
        return created;
    }

    double score(double textSim, double distanceM, double days) {
        double s = 0.6 * clamp(textSim)
                + 0.25 * clamp(1 - distanceM / props.radiusM())
                + 0.15 * clamp(1 - days / props.maxDays());
        return clamp(s);
    }

    /**
     * Резервна сличност без AI: колку од зборовите на пократкиот опис се наоѓаат и во другиот
     * (overlap coefficient). Пр. „бигл, бела, кафеава, црвен оков“ и „бигл, бела, кафеава“ → 1.0
     */
    static double keywordSimilarity(Report a, Report b) {
        Set<String> ta = tokens(a), tb = tokens(b);
        if (ta.isEmpty() || tb.isEmpty()) return 0;
        Set<String> common = new HashSet<>(ta);
        common.retainAll(tb);
        return (double) common.size() / Math.min(ta.size(), tb.size());
    }

    private static Set<String> tokens(Report r) {
        String text = Stream.of(r.getBreed(), r.getColors(), r.getFeatures(), sizeWord(r.getSize()))
                .filter(s -> s != null && !s.isBlank())
                .collect(Collectors.joining(" "))
                .toLowerCase(Locale.ROOT);
        return Arrays.stream(text.split("[^\\p{L}\\p{N}]+"))
                .filter(w -> w.length() >= 3 && !STOP_WORDS.contains(w))
                .collect(Collectors.toSet());
    }

    static String toVectorLiteral(float[] v) {
        List<String> parts = new ArrayList<>(v.length);
        for (float f : v) parts.add(Float.toString(f));
        return "[" + String.join(",", parts) + "]";
    }

    static String speciesWord(Species s) {
        if (s == null) return null;
        return switch (s) {
            case DOG -> "куче";
            case CAT -> "мачка";
            case OTHER -> "друго";
        };
    }

    static String sizeWord(PetSize s) {
        if (s == null) return null;
        return switch (s) {
            case SMALL -> "мало";
            case MEDIUM -> "средно";
            case LARGE -> "големо";
        };
    }

    private static double clamp(double x) {
        return Math.max(0, Math.min(1, x));
    }
}
