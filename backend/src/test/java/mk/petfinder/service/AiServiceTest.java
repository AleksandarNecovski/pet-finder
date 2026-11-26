package mk.petfinder.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

class AiServiceTest {

    @Test
    void exactSizeIsKept() {
        float[] v = new float[1536];
        v[0] = 0.5f;
        assertThat(AiService.fitDimensions(v)).isSameAs(v);
    }

    @Test
    void longerVectorIsCutAndNormalized() {
        float[] v = new float[3072];
        v[0] = 3;
        v[1] = 4;
        v[2000] = 100;                       // по 1536 → се отфрла
        float[] out = AiService.fitDimensions(v);
        assertThat(out).hasSize(1536);
        assertThat(out[0]).isCloseTo(0.6f, within(1e-6f));
        assertThat(out[1]).isCloseTo(0.8f, within(1e-6f));
    }

    @Test
    void shorterOrMissingVectorIsRejected() {
        assertThat(AiService.fitDimensions(new float[768])).isNull();
        assertThat(AiService.fitDimensions(null)).isNull();
    }
}
