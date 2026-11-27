package mk.petfinder.service;

import lombok.RequiredArgsConstructor;
import mk.petfinder.dto.report.CreateReportRequest;
import mk.petfinder.dto.report.ReportResponse;
import mk.petfinder.dto.report.ReportResponse.ContactInfo;
import mk.petfinder.dto.report.UpdateReportRequest;
import mk.petfinder.exception.ApiException;
import mk.petfinder.model.Report;
import mk.petfinder.model.TextList;
import mk.petfinder.model.User;
import mk.petfinder.model.enums.MatchStatus;
import mk.petfinder.model.enums.ReportStatus;
import mk.petfinder.model.enums.ReportType;
import mk.petfinder.model.enums.Species;
import mk.petfinder.repository.MatchRepository;
import mk.petfinder.repository.MatchRepository.ReportMatchCount;
import mk.petfinder.repository.ReportRepository;
import mk.petfinder.repository.ReportRepository.ReportHit;
import mk.petfinder.repository.UserRepository;
import mk.petfinder.security.CurrentUser;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private static final ZoneId SKOPJE = ZoneId.of("Europe/Skopje");
    private static final double MAX_RADIUS_KM = 100;

    private final ReportRepository reports;
    private final UserRepository users;
    private final MatchRepository matches;
    private final ApplicationEventPublisher events;

    /** Пријави за мапата. lat и lng се праќаат заедно; без нив нема растојание ни радиус. */
    @Transactional(readOnly = true)
    public List<ReportResponse> search(Double lat, Double lng, Double radiusKm,
                                       ReportType type, Species species, LocalDate from) {
        if ((lat == null) != (lng == null)) {
            throw ApiException.badRequest("lat и lng се праќаат заедно");
        }
        if (lat != null && (lat < -90 || lat > 90 || lng < -180 || lng > 180)) {
            throw ApiException.badRequest("Невалидни координати");
        }
        if (radiusKm != null && (radiusKm <= 0 || radiusKm > MAX_RADIUS_KM)) {
            throw ApiException.badRequest("radiusKm мора да биде помеѓу 0 и " + (int) MAX_RADIUS_KM);
        }
        Double radiusM = radiusKm == null ? null : radiusKm * 1000;
        Instant fromDate = from == null ? null : from.atStartOfDay(SKOPJE).toInstant();

        List<ReportHit> hits = reports.search(lat, lng, radiusM,
                type == null ? null : type.name(),
                species == null ? null : species.name(),
                fromDate);

        Map<Long, Report> byId = reports.findAllById(hits.stream().map(ReportHit::getId).toList()).stream()
                .collect(Collectors.toMap(Report::getId, Function.identity()));

        // редоследот (најблиски прво) го одредува SQL-от
        return hits.stream()
                .map(h -> {
                    Report r = byId.get(h.getId());
                    return r == null ? null : ReportResponse.from(r, h.getDistance(), null);
                })
                .filter(Objects::nonNull)
                .toList();
    }

    /** Детали. Телефонот и email-от на сопственикот се гледаат само ако си најавен. */
    @Transactional(readOnly = true)
    public ReportResponse get(Long id) {
        Report r = reports.findById(id).orElseThrow(() -> ApiException.notFound("Пријавата не постои"));
        User owner = r.getUser();
        boolean visible = CurrentUser.isLoggedIn();
        ContactInfo contact = new ContactInfo(owner.getName(),
                visible ? owner.getPhone() : null,
                visible ? owner.getEmail() : null,
                visible);
        return ReportResponse.from(r, null, contact);
    }

    /** Нова пријава. По commit, ReportSavedEvent ги стартува AI векторот и барањето поклопувања. */
    @Transactional
    public ReportResponse create(Long userId, CreateReportRequest req) {
        User owner = users.findById(userId).orElseThrow(() -> ApiException.unauthorized("Корисникот не постои"));
        Report r = new Report();
        r.setUser(owner);
        r.setType(req.type());
        r.setStatus(ReportStatus.ACTIVE);
        applyFields(r, req);
        Report saved = reports.save(r);
        events.publishEvent(new ReportSavedEvent(saved.getId()));
        return ReportResponse.from(saved, null, null);
    }

    /**
     * „Уреди“: само описните полиња (име, раса, големина, бои, особини, опис, дополнително).
     * Само сопственикот, само активни пријави. Типот, видот, локацијата, датумот и сликата остануваат.
     * Описот влегува во AI векторот, па по зачувување векторот се прави одново и повторно се бараат
     * поклопувања (постоечките остануваат, нови не се дуплираат).
     */
    @Transactional
    public ReportResponse update(Long userId, Long reportId, UpdateReportRequest req) {
        Report r = reports.findById(reportId).orElseThrow(() -> ApiException.notFound("Пријавата не постои"));
        if (!r.getUser().getId().equals(userId)) {
            throw ApiException.forbidden("Само сопственикот може да ја уредува пријавата");
        }
        if (r.getStatus() != ReportStatus.ACTIVE) {
            throw ApiException.conflict("Решените пријави не може да се уредуваат");
        }
        r.setName(blankToNull(req.name()));
        r.setBreed(blankToNull(req.breed()));
        r.setSize(req.size());
        r.setColors(TextList.join(req.colors()));
        r.setFeatures(TextList.join(req.features()));
        r.setDescription(blankToNull(req.description()));
        r.setNotes(blankToNull(req.notes()));
        events.publishEvent(new ReportSavedEvent(r.getId()));
        // со newMatchCount, за картичката во „Мои пријави“ да не го изгуби бројот
        return ReportResponse.from(r, null, null, (int) matches.countForReport(r.getId(), MatchStatus.NEW));
    }

    private static void applyFields(Report r, CreateReportRequest req) {
        r.setName(blankToNull(req.name()));
        r.setSpecies(req.species());
        r.setBreed(blankToNull(req.breed()));
        r.setColors(TextList.join(req.colors()));
        r.setSize(req.size());
        r.setFeatures(TextList.join(req.features()));
        r.setDescription(blankToNull(req.description()));
        r.setNotes(blankToNull(req.notes()));
        r.setImageUrl(blankToNull(req.imageUrl()));
        r.setLat(req.lat());
        r.setLng(req.lng());
        r.setAddress(blankToNull(req.address()));
        r.setEventDate(req.eventDate());
    }

    /** „Миленичето е пронајдено“. Само сопственикот; повторен повик не прави ништо. */
    @Transactional
    public ReportResponse resolve(Long userId, Long reportId) {
        Report r = reports.findById(reportId).orElseThrow(() -> ApiException.notFound("Пријавата не постои"));
        if (!r.getUser().getId().equals(userId)) {
            throw ApiException.forbidden("Само сопственикот може да ја затвори пријавата");
        }
        r.setStatus(ReportStatus.RESOLVED);
        return ReportResponse.from(r, null, null);
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    /**
     * Пријавите на најавениот корисник (активни и решени), најнови прво.
     * newMatchCount = поклопувања што чекаат одлука (NEW); кај решените е 0.
     */
    @Transactional(readOnly = true)
    public List<ReportResponse> mine(Long userId) {
        Map<Long, Long> newCounts = matches.countByReportForUser(userId, MatchStatus.NEW.name()).stream()
                .collect(Collectors.toMap(ReportMatchCount::getReportId, ReportMatchCount::getCount));
        return reports.findByUserIdOrderByCreatedAtDescIdDesc(userId).stream()
                .map(r -> ReportResponse.from(r, null, null, r.getStatus() == ReportStatus.ACTIVE
                        ? newCounts.getOrDefault(r.getId(), 0L).intValue() : 0))
                .toList();
    }
}
