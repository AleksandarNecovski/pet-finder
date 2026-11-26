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
 * 1) describe: слика → PetDescription (vision модел, стандардно бесплатниот Gemini Flash-Lite)
 * 2) embed: текст → вектор од 1536 броеви (стандардно gemini-embedding-001)
 * Без клуч (AI_API_KEY) сервисот е исклучен: describe фрла AiUnavailableException, embed враќа празно.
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

    static final int EMBEDDING_DIMENSIONS = 1536;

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
            log.warn("AI клучот не е поставен: AI анализата е исклучена, поклопувањата користат споредба на зборови");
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
            return Optional.ofNullable(fitDimensions(embeddings.embed(text)));
        } catch (RuntimeException e) {
            log.warn("Embedding не успеа: {}", e.getMessage());
            return Optional.empty();
        }
    }

    /**
     * Базата чува vector(1536). Ако моделот врати подолг вектор (пр. Gemini со 3072),
     * се земаат првите 1536 броеви и повторно се нормализира (моделите се тренирани за ова скратување).
     * Пократок вектор не може да се зачува, па се враќа null.
     */
    static float[] fitDimensions(float[] v) {
        if (v == null || v.length < EMBEDDING_DIMENSIONS) {
            return null;
        }
        if (v.length == EMBEDDING_DIMENSIONS) {
            return v;
        }
        float[] out = new float[EMBEDDING_DIMENSIONS];
        double norm = 0;
        for (int i = 0; i < EMBEDDING_DIMENSIONS; i++) {
            out[i] = v[i];
            norm += (double) v[i] * v[i];
        }
        norm = Math.sqrt(norm);
        if (norm > 0) {
            for (int i = 0; i < out.length; i++) {
                out[i] = (float) (out[i] / norm);
            }
        }
        return out;
    }

    public static class AiUnavailableException extends RuntimeException {
        public AiUnavailableException() {
            super("AI не е поставен (недостасува AI_API_KEY)");
        }
    }
}
