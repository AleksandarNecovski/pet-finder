package mk.petfinder.service;

import mk.petfinder.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.MimeType;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;

/**
 * Ги чува сликите во локалната папка uploads/ со случајно (UUID) име.
 * Подоцна може да се замени со Cloudinary без промени во останатиот код.
 */
@Service
public class ImageStorageService {

    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp");

    private final Path root;

    public ImageStorageService(@Value("${app.uploads-dir:uploads}") String uploadsDir) {
        this.root = Path.of(uploadsDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(root);
        } catch (IOException e) {
            throw new UncheckedIOException("Не може да се креира папката " + root, e);
        }
    }

    /** Зачувана слика: URL за frontend-от, патека на дискот и тип (за AI). */
    public record StoredImage(String url, Path path, MimeType mimeType) {
    }

    public StoredImage store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw ApiException.badRequest("Сликата е задолжителна");
        }
        String contentType = file.getContentType();
        String ext = contentType == null ? null : EXTENSIONS.get(contentType.toLowerCase());
        if (ext == null) {
            throw ApiException.badRequest("Дозволени се само JPG, PNG и WEBP слики");
        }
        try {
            byte[] bytes = file.getBytes();
            if (!matchesSignature(bytes, ext)) {
                throw ApiException.badRequest("Фајлот не е валидна слика");
            }
            String name = UUID.randomUUID() + "." + ext;
            Path target = root.resolve(name);
            Files.write(target, bytes);
            return new StoredImage("/uploads/" + name, target, MimeType.valueOf(contentType.toLowerCase()));
        } catch (IOException e) {
            throw new UncheckedIOException("Сликата не може да се зачува", e);
        }
    }

    /** Проверка на првите бајти, за да не се прифати друг фајл само со сменето име/тип. */
    private static boolean matchesSignature(byte[] b, String ext) {
        return switch (ext) {
            case "jpg" -> b.length > 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF;
            case "png" -> b.length > 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G';
            case "webp" -> b.length > 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                    && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P';
            default -> false;
        };
    }
}
