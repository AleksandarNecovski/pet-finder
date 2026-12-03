package mk.petfinder.dto.notification;

import mk.petfinder.model.Match;
import mk.petfinder.model.Notification;
import mk.petfinder.model.enums.NotificationType;

import java.time.Instant;

/**
 * { id, type, matchId, reportId, score, distanceM, message, isRead, createdAt }
 * reportId = твојата пријава поврзана со поклопувањето (за линк кон детали).
 * score и distanceM се од поклопувањето, за frontend-от да ги прикаже на избраниот јазик.
 */
public record NotificationResponse(Long id, NotificationType type, Long matchId, Long reportId,
                                   Double score, Double distanceM, String message, boolean isRead, Instant createdAt) {

    public static NotificationResponse from(Notification n, Long userId) {
        Match m = n.getMatch();
        Long reportId = null;
        if (m != null) {
            reportId = m.getLostReport().getUser().getId().equals(userId) ? m.getLostReport().getId() : m.getFoundReport().getId();
        }
        return new NotificationResponse(n.getId(), n.getType(), m == null ? null : m.getId(), reportId,
                m == null ? null : m.getScore(), m == null ? null : m.getDistanceM(),
                n.getMessage(), n.isRead(), n.getCreatedAt());
    }
}
