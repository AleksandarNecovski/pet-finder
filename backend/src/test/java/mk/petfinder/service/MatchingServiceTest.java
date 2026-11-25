package mk.petfinder.service;

import mk.petfinder.model.Report;
import mk.petfinder.model.enums.PetSize;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

/** Формулата и споредбата на зборови, без база (брзо, за CI). */
class MatchingServiceTest {

    private final MatchingService service =
            new MatchingService(null, null, null, new MatchingProperties(5000, 30, 0.70));

    @Test
    void identicalDescriptionNearbyAndSameDayIsAlmostPerfect() {
        assertThat(service.score(1.0, 0, 0)).isCloseTo(1.0, within(1e-9));
    }

    @Test
    void scoreFollowsTheWeightsFromTheReadme() {
        // 0.6·0.9 + 0.25·(1 − 1200/5000) + 0.15·(1 − 2/30)
        double expected = 0.6 * 0.9 + 0.25 * (1 - 1200 / 5000.0) + 0.15 * (1 - 2 / 30.0);
        assertThat(service.score(0.9, 1200, 2)).isCloseTo(expected, within(1e-9));
    }

    @Test
    void farAwayAndOldPartsNeverGoNegative() {
        assertThat(service.score(0.5, 20_000, 90)).isCloseTo(0.3, within(1e-9));
    }

    @Test
    void keywordSimilarityIgnoresStopWordsAndCase() {
        Report a = report("Бигл", "бела, кафеава", "Црвен оков со медалјон", PetSize.MEDIUM);
        Report b = report("бигл", "Бела, Кафеава", "црвен оков", PetSize.MEDIUM);
        // b: {бигл, бела, кафеава, црвен, оков, средно} е целосно содржано во a
        assertThat(MatchingService.keywordSimilarity(a, b)).isEqualTo(1.0);
    }

    @Test
    void keywordSimilarityIsLowForDifferentPets() {
        Report a = report("Хаски", "сива, бела", "сини очи", PetSize.LARGE);
        Report b = report("Пудлица", "црна", "потстрижена", PetSize.SMALL);
        assertThat(MatchingService.keywordSimilarity(a, b)).isZero();
    }

    @Test
    void vectorLiteralIsPgvectorFormat() {
        assertThat(MatchingService.toVectorLiteral(new float[]{0.5f, -1.25f})).isEqualTo("[0.5,-1.25]");
    }

    @Test
    void distanceIsMetersUnderOneKilometer() {
        assertThat(NotificationService.formatDistance(850)).isEqualTo("850 m");
        assertThat(NotificationService.formatDistance(1234)).isEqualTo("1.2 km");
    }

    private static Report report(String breed, String colors, String features, PetSize size) {
        Report r = new Report();
        r.setBreed(breed);
        r.setColors(colors);
        r.setFeatures(features);
        r.setSize(size);
        return r;
    }
}
