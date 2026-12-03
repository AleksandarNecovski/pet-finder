package mk.petfinder.service;

import lombok.RequiredArgsConstructor;
import mk.petfinder.dto.notification.NotificationResponse;
import mk.petfinder.exception.ApiException;
import mk.petfinder.model.Match;
import mk.petfinder.model.Notification;
import mk.petfinder.model.Report;
import mk.petfinder.model.User;
import mk.petfinder.model.enums.NotificationType;
import mk.petfinder.model.enums.Species;
import mk.petfinder.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notifications;
    private final MailService mail;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    /**
     * Известување до двајцата корисници за ново поклопување, пр.
     * „Можно поклопување: Пронајдено куче 1.2 km од вашата пријава, пред 1 ден“
     */
    @Transactional
    public void notifyNewMatch(Match m) {
        Report lost = m.getLostReport();
        Report found = m.getFoundReport();
        String distance = formatDistance(m.getDistanceM());
        int percent = (int) Math.round(m.getScore() * 100);

        String forPet = lost.getName() == null ? "" : " за " + lost.getName();
        create(lost.getUser(), m, NotificationType.NEW_MATCH, "Можно поклопување" + forPet + " (" + percent + "%): " + withState(found.getSpecies(), true)
                + " " + distance + " од вашата пријава, " + timeAgo(found.getEventDate()), lost.getId());
        create(found.getUser(), m, NotificationType.NEW_MATCH, "Можно поклопување (" + percent + "%): " + withState(lost.getSpecies(), false)
                + " " + distance + " од местото каде го најдовте, " + timeAgo(lost.getEventDate()), found.getId());
    }

    /** Кога едната страна ќе потврди, другата добива известување. */
    @Transactional
    public void notifyConfirmed(Match m, Long confirmedByUserId) {
        boolean byLostOwner = m.getLostReport().getUser().getId().equals(confirmedByUserId);
        Report otherReport = byLostOwner ? m.getFoundReport() : m.getLostReport();
        create(otherReport.getUser(), m, NotificationType.MATCH_CONFIRMED,
                "Поклопувањето е потврдено! Контактирајте се за " + speciesWord(m.getLostReport().getSpecies(), true) + ".",
                otherReport.getId());
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> list(Long userId) {
        return notifications.findByUserIdOrderByCreatedAtDescIdDesc(userId, Limit.of(50)).stream()
                .map(n -> NotificationResponse.from(n, userId))
                .toList();
    }

    @Transactional
    public NotificationResponse markRead(Long userId, Long notificationId) {
        Notification n = notifications.findById(notificationId)
                .filter(x -> x.getUser().getId().equals(userId))
                .orElseThrow(() -> ApiException.notFound("Известувањето не постои"));
        n.setRead(true);
        return NotificationResponse.from(n, userId);
    }

    @Transactional
    public int markAllRead(Long userId) {
        return notifications.markAllRead(userId);
    }

    private void create(User user, Match m, NotificationType type, String message, Long ownReportId) {
        Notification n = new Notification();
        n.setUser(user);
        n.setMatch(m);
        n.setType(type);
        n.setMessage(message);
        notifications.save(n);
        String link = frontendUrl + "/reports/" + ownReportId;
        mail.send(user.getEmail(), subject(message),
                EmailTemplate.text(user.getName(), message, link),
                EmailTemplate.html(user.getName(), message, link));
    }

    /**
     * Насловот е првиот дел од пораката, до „:“ или „!“:
     * „Можно поклопување за Макс (91%): …“ → „Шапа: Можно поклопување за Макс (91%)“
     * „Поклопувањето е потврдено! …“ → „Шапа: Поклопувањето е потврдено“
     */
    static String subject(String message) {
        String head = message.split("[:!]", 2)[0].trim();
        return "Шапа: " + (head.isEmpty() ? "Известување" : head);
    }

    /** Под 1000 m во метри, над тоа во km со една децимала. */
    static String formatDistance(double meters) {
        if (meters < 1000) return Math.round(meters) + " m";
        return String.format(Locale.ROOT, "%.1f km", meters / 1000);
    }

    static String timeAgo(Instant when) {
        long days = Duration.between(when, Instant.now()).toDays();
        if (days <= 0) return "денес";
        if (days == 1) return "пред 1 ден";
        return "пред " + days + " дена";
    }

    /** „Пронајдено куче“, „Пронајдена мачка“, „Изгубен миленик“: придавката по родот на именката. */
    static String withState(Species s, boolean found) {
        String stem = found ? "Пронајден" : "Изгубен";
        return switch (s) {
            case DOG -> stem + "о куче";
            case CAT -> stem + "а мачка";
            case OTHER -> stem + " миленик";
        };
    }

    private static String speciesWord(Species s, boolean possessive) {
        return switch (s) {
            case DOG -> possessive ? "кучето" : "куче";
            case CAT -> possessive ? "мачката" : "мачка";
            case OTHER -> possessive ? "миленикот" : "миленик";
        };
    }
}
