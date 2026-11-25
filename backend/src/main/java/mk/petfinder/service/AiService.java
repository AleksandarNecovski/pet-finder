package mk.petfinder.service;

import lombok.extern.slf4j.Slf4j;
import mk.petfinder.dto.ai.PetDescription;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.util.MimeType;

import java.util.Optional;

/**
 * Двата AI повика од планот:
 * 1) describe: слика → PetDescription (vision модел gpt-4o-mini)
 * 2) embed: текст → вектор од 1536 броеви (text-embedding-3-small)
 * Без OPENAI_API_KEY сервисот е исклучен: describe фрла AiUnavailableException, embed враќа празно.
 */
@Slf4j
@Service
public class AiService {

    private static final String PROMPT = """
            Анализирај го миленичето на сликата и одговори САМО со JSON според шемата.
            species: точно една од DOG, CAT, OTHER.
            size: точно една од SMALL, MEDIUM, LARGE (проценка според телото).
            breed: раса на македонски; ако не е јасно напиши „мешанец“.
            colors: листа бои на македонски, пр. ["бела", "кафеава"].
            features: листа видливи особини на македонски (дамки, оков, медалјон, лузни, исечено уво...).
            summary: една реченица опис на македонски.
            Ако на сликата нема животно: species = OTHER, а во summary напиши дека нема миленик.
            """;

    private final ChatClient chat;
    private final EmbeddingModel embeddings;
    private final boolean enabled;

    public AiService(ChatClient.Builder chatBuilder,
                     EmbeddingModel embeddings,
                     @Value("${spring.ai.openai.api-key:}") String apiKey) {
        this.chat = chatBuilder.build();
        this.embeddings = embeddings;
        this.enabled = apiKey != null && !apiKey.isBlank() && !"not-set".equals(apiKey);
        if (!enabled) {
            log.warn("OPENAI_API_KEY не е поставен: AI анализата е исклучена, поклопувањата користат споредба на зборови");
        }
    }

    public boolean isEnabled() {
        return enabled;
    }

    public PetDescription describe(Resource image, MimeType mimeType) {
        if (!enabled) {
            throw new AiUnavailableException();
        }
        return chat.prompt()
                .user(u -> u.text(PROMPT).media(mimeType, image))
                .call()
                .entity(PetDescription.class);
    }

    /** Вектор за текстот, или празно ако AI е исклучен / повикот не успеал. */
    public Optional<float[]> embed(String text) {
        if (!enabled || text == null || text.isBlank()) {
            return Optional.empty();
        }
        try {
            return Optional.of(embeddings.embed(text));
        } catch (RuntimeException e) {
            log.warn("Embedding не успеа: {}", e.getMessage());
            return Optional.empty();
        }
    }

    public static class AiUnavailableException extends RuntimeException {
        public AiUnavailableException() {
            super("AI не е поставен (недостасува OPENAI_API_KEY)");
        }
    }
}
