package mk.petfinder.controller;

import lombok.RequiredArgsConstructor;
import mk.petfinder.dto.notification.NotificationResponse;
import mk.petfinder.exception.ApiException;
import mk.petfinder.security.CurrentUser;
import mk.petfinder.service.NotificationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    /** Последните 50, најнови прво. Frontend ова го повикува на секои 30 s. */
    @GetMapping
    public List<NotificationResponse> list() {
        return notificationService.list(currentUserId());
    }

    @PutMapping("/{id}/read")
    public NotificationResponse markRead(@PathVariable Long id) {
        return notificationService.markRead(currentUserId(), id);
    }

    /** „Означи ги сите прочитани“ → { updated: N } */
    @PutMapping("/read-all")
    public Map<String, Integer> markAllRead() {
        return Map.of("updated", notificationService.markAllRead(currentUserId()));
    }

    private static Long currentUserId() {
        return CurrentUser.id().orElseThrow(() -> ApiException.unauthorized("Не сте најавени"));
    }
}
