package mk.petfinder.model;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;

/**
 * Боите и особините во базата се чуваат како текст одделен со запирка („бела, кафеава“),
 * а во API-то се листа (["бела", "кафеава"]). Овде е претворањето во двете насоки.
 */
public final class TextList {

    private static final String SEPARATOR = ", ";

    private TextList() {
    }

    /** ["бела", " кафеава ", ""] → "бела, кафеава" (празни се игнорираат; празна листа → null) */
    public static String join(List<String> items) {
        if (items == null) return null;
        String joined = items.stream()
                .filter(Objects::nonNull)
                .map(s -> s.replace(",", " ").trim())   // запирка во ставка би ја поделила при читање
                .filter(s -> !s.isEmpty())
                .distinct()
                .reduce((a, b) -> a + SEPARATOR + b)
                .orElse(null);
        return joined;
    }

    /** "бела, кафеава" → ["бела", "кафеава"]; null → [] */
    public static List<String> split(String text) {
        if (text == null || text.isBlank()) return List.of();
        return Arrays.stream(text.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }
}
