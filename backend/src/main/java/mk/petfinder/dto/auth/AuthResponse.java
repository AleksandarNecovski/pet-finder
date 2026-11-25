package mk.petfinder.dto.auth;

/** Одговор на POST /api/auth/login: { token, user: { id, name, email, phone } }. */
public record AuthResponse(String token, UserResponse user) {
}
