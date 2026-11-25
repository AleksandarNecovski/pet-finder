package mk.petfinder.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Swagger UI на http://localhost:8080/swagger-ui.html
 * Најава: POST /api/auth/login → копирај го „token“ → копче „Authorize“ горе десно → залепи го.
 */
@Configuration
public class OpenApiConfig {

    private static final String BEARER = "bearerAuth";

    @Bean
    OpenAPI petFinderOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Шапа — Изгубени и најдени миленици API")
                        .version("1.0")
                        .description("""
                                Најава: POST /api/auth/login (демо: ana@example.com / demo1234), копирај го token, \
                                кликни „Authorize“ и залепи го. Потоа можеш да ги пробаш и заштитените ендпоинти."""))
                .components(new Components().addSecuritySchemes(BEARER,
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList(BEARER));
    }
}
