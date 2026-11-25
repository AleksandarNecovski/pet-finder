package mk.petfinder.dto.match;

import jakarta.validation.constraints.NotNull;
import mk.petfinder.model.enums.MatchStatus;

/** { "status": "CONFIRMED" } или { "status": "REJECTED" } */
public record MatchDecisionRequest(@NotNull(message = "Изберете CONFIRMED или REJECTED") MatchStatus status) {
}
