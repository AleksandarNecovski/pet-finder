package mk.petfinder.service;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** app.matching.* од application.yml: радиус (m), колку дена наназад и праг за поклопување. */
@ConfigurationProperties(prefix = "app.matching")
public record MatchingProperties(double radiusM, int maxDays, double threshold) {
}
