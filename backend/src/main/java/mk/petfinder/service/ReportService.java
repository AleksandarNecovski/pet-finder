package mk.petfinder.service;

import lombok.RequiredArgsConstructor;
import mk.petfinder.dto.report.ReportResponse;
import mk.petfinder.dto.report.ReportResponse.ContactInfo;
import mk.petfinder.exception.ApiException;
import mk.petfinder.model.Report;
import mk.petfinder.model.User;
import mk.petfinder.model.enums.ReportType;
import mk.petfinder.model.enums.Species;
import mk.petfinder.repository.ReportRepository;
import mk.petfinder.repository.ReportRepository.ReportHit;
import mk.petfinder.security.CurrentUser;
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

    /** Пријавите на најавениот корисник (активни и решени), најнови прво. */
    @Transactional(readOnly = true)
    public List<ReportResponse> mine(Long userId) {
        return reports.findByUserIdOrderByCreatedAtDescIdDesc(userId).stream()
                .map(r -> ReportResponse.from(r, null, null))
                .toList();
    }
}
