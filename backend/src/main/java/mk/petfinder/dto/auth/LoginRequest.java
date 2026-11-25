package mk.petfinder.dto.auth;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Email-от е задолжителен") String email,
        @NotBlank(message = "Лозинката е задолжителна") String password
) {
}
