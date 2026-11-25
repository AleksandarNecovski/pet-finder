package mk.petfinder.model;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class TextListTest {

    @Test
    void joinTrimsSkipsBlanksAndDuplicates() {
        assertThat(TextList.join(List.of(" бела ", "", "кафеава", "бела"))).isEqualTo("бела, кафеава");
    }

    @Test
    void joinOfNullOrEmptyIsNull() {
        assertThat(TextList.join(null)).isNull();
        assertThat(TextList.join(List.of(" ", ""))).isNull();
        assertThat(TextList.join(Arrays.asList("x", null))).isEqualTo("x");
    }

    @Test
    void commaInsideAnItemDoesNotSplitItLater() {
        String stored = TextList.join(List.of("црвен оков, медалјон"));
        assertThat(TextList.split(stored)).containsExactly("црвен оков  медалјон");
    }

    @Test
    void splitIsTheReverseOfJoin() {
        assertThat(TextList.split("бела, кафеава ,црна")).containsExactly("бела", "кафеава", "црна");
        assertThat(TextList.split(null)).isEmpty();
        assertThat(TextList.split("  ")).isEmpty();
    }
}
