package mk.petfinder.service;

import lombok.RequiredArgsConstructor;
import mk.petfinder.dto.auth.AuthResponse;
import mk.petfinder.dto.auth.LoginRequest;
import mk.petfinder.dto.auth.RegisterRequest;
import mk.petfinder.dto.auth.UserResponse;
import mk.petfinder.exception.ApiException;
import mk.petfinder.model.User;
import mk.petfinder.repository.UserRepository;
import mk.petfinder.security.JwtService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public UserResponse register(RegisterRequest req) {
        String email = normalizeEmail(req.email());
        if (users.existsByEmail(email)) {
            throw ApiException.conflict("Веќе постои корисник со овој email");
        }
        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setPhone(req.phone() == null || req.phone().isBlank() ? null : req.phone().trim());
        try {
            return UserResponse.from(users.saveAndFlush(user));
        } catch (DataIntegrityViolationException e) {
            // двајца истовремено со ист email
            throw ApiException.conflict("Веќе постои корисник со овој email");
        }
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = users.findByEmail(normalizeEmail(req.email()))
                .filter(u -> passwordEncoder.matches(req.password(), u.getPasswordHash()))
                // иста порака за непостоечки email и погрешна лозинка
                .orElseThrow(() -> ApiException.unauthorized("Погрешен email или лозинка"));
        return new AuthResponse(jwtService.generateToken(user), UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public UserResponse me(Long userId) {
        return users.findById(userId)
                .map(UserResponse::from)
                .orElseThrow(() -> ApiException.unauthorized("Корисникот не постои"));
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
