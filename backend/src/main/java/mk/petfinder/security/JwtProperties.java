package mk.petfinder.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

/** app.jwt.secret и app.jwt.expiration од application.yml */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(String secret, Duration expiration) {
}
