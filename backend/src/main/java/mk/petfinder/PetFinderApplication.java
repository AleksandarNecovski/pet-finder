package mk.petfinder;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

// Корисниците се најавуваат со JWT, па не ни треба автоматскиот корисник со генерирана лозинка.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@ConfigurationPropertiesScan
public class PetFinderApplication {

    public static void main(String[] args) {
        SpringApplication.run(PetFinderApplication.class, args);
    }
}
