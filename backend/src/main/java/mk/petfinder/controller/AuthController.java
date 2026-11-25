package mk.petfinder.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import mk.petfinder.dto.auth.AuthResponse;
import mk.petfinder.dto.auth.LoginRequest;
import mk.petfinder.dto.auth.RegisterRequest;
import mk.petfinder.dto.auth.UserResponse;
import mk.petfinder.exception.ApiException;
import mk.petfinder.security.CurrentUser;
import mk.petfinder.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /** 201 → { id, name, email, phone }; 409 ако email-от постои; 400 со „errors“ за невалидна форма. */
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    /** 200 → { token, user }; 401 за погрешни податоци. */
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    /** Најавениот корисник (за frontend по освежување на страницата). */
    @GetMapping("/me")
    public UserResponse me() {
        Long userId = CurrentUser.id().orElseThrow(() -> ApiException.unauthorized("Не сте најавени"));
        return authService.me(userId);
    }
}
