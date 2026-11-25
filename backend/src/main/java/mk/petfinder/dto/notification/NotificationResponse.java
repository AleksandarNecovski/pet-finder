package mk.petfinder.dto.notification;

import mk.petfinder.model.Match;
import mk.petfinder.model.Notification;

import java.time.Instant;

/**
 * { id, matchId, reportId, message, isRead, createdAt }
 * reportId = твојата пријава поврзана со поклопувањето (за линк кон детали).
 */
public record NotificationResponse(Long id, Long matchId, Long reportId, String message, boolean isRead, Instant createdAt) {

    public static NotificationResponse from(Notification n, Long userId) {
        Match m = n.getMatch();
        Long reportId = null;
        if (m != null) {
            reportId = m.getLostReport().getUser().getId().equals(userId) ? m.getLostReport().getId() : m.getFoundReport().getId();
        }
        return new NotificationResponse(n.getId(), m == null ? null : m.getId(), reportId,
                n.getMessage(), n.isRead(), n.getCreatedAt());
    }
}
