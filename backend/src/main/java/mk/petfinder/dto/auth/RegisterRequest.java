package mk.petfinder.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Името е задолжително")
        @Size(max = 100, message = "Името може да има најмногу 100 знаци")
        String name,

        @NotBlank(message = "Email-от е задолжителен")
        @Email(message = "Невалиден email")
        @Size(max = 255, message = "Email-от е предолг")
        String email,

        // BCrypt користи најмногу 72 бајти, затоа горна граница
        @NotBlank(message = "Лозинката е задолжителна")
        @Size(min = 8, message = "Лозинката мора да има најмалку 8 знаци")
        @Size(max = 72, message = "Лозинката може да има најмногу 72 знаци")
        String password,

        @Size(max = 30, message = "Телефонот е предолг")
        @Pattern(regexp = "^$|^[+0-9 ()/-]{6,30}$", message = "Невалиден телефонски број")
        String phone
) {
}
