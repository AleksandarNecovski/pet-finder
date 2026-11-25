package mk.petfinder.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * По зачувување на нова пријава (по commit, во позадина, за POST да врати веднаш):
 * 1) AI вектор од описот (ако има OpenAI клуч), 2) барање поклопувања.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class MatchingListener {

    private final AiService ai;
    private final MatchingService matching;

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onReportCreated(ReportCreatedEvent event) {
        Long id = event.reportId();
        try {
            ai.embed(matching.embeddingText(id)).ifPresent(vector -> matching.saveEmbedding(id, vector));
            matching.findMatches(id);
        } catch (RuntimeException e) {
            log.error("Барањето поклопувања за пријава {} не успеа", id, e);
        }
    }
}
