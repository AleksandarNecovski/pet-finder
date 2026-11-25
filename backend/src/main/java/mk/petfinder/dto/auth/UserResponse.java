package mk.petfinder.dto.auth;

import mk.petfinder.model.User;

/** Корисник како што го гледа frontend-от: { id, name, email, phone }. */
public record UserResponse(Long id, String name, String email, String phone) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getPhone());
    }
}
