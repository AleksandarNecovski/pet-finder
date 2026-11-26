package mk.petfinder.service;

import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.util.Set;

/**
 * Ги брише метаподатоците од слика (EXIF со GPS локација, XMP, коментари) без прекодирање,
 * па квалитетот не се менува. Ако фајлот е необичен/оштетен, се враќа непроменет.
 * JPEG: ги отстранува APP1 (EXIF/XMP), APP3–APP13, APP15 и COM; ги задржува JFIF, ICC (APP2) и Adobe (APP14).
 * PNG: ги отстранува eXIf, tEXt, zTXt, iTXt и tIME.
 * WebP: ги отстранува EXIF и XMP и ги брише нивните ознаки во VP8X.
 */
public final class ImageMetadataStripper {

    private static final Set<String> PNG_DROP = Set.of("eXIf", "tEXt", "zTXt", "iTXt", "tIME");

    private ImageMetadataStripper() {
    }

    public static byte[] strip(byte[] data, String ext) {
        try {
            return switch (ext) {
                case "jpg" -> jpeg(data);
                case "png" -> png(data);
                case "webp" -> webp(data);
                default -> data;
            };
        } catch (RuntimeException e) {
            return data;  // подобро оригинал отколку оштетена слика
        }
    }

    // ---------------- JPEG ----------------
    static byte[] jpeg(byte[] in) {
        if (in.length < 4 || (in[0] & 0xFF) != 0xFF || (in[1] & 0xFF) != 0xD8) return in;
        ByteArrayOutputStream out = new ByteArrayOutputStream(in.length);
        out.write(0xFF);
        out.write(0xD8);
        int i = 2;
        while (i + 4 <= in.length) {
            if ((in[i] & 0xFF) != 0xFF) return in;
            int marker = in[i + 1] & 0xFF;
            if (marker == 0xFF) {            // padding
                i++;
                continue;
            }
            if (marker == 0xDA || marker == 0xD9) {   // почеток на сликата / крај: остатокот се копира како што е
                out.write(in, i, in.length - i);
                return out.toByteArray();
            }
            if (marker == 0x01 || (marker >= 0xD0 && marker <= 0xD7)) {   // маркери без должина
                out.write(in, i, 2);
                i += 2;
                continue;
            }
            int len = ((in[i + 2] & 0xFF) << 8) | (in[i + 3] & 0xFF);
            if (len < 2 || i + 2 + len > in.length) return in;
            if (!dropJpegSegment(marker)) {
                out.write(in, i, 2 + len);
            }
            i += 2 + len;
        }
        return in;
    }

    private static boolean dropJpegSegment(int marker) {
        if (marker == 0xFE) return true;                         // COM (коментар)
        if (marker < 0xE0 || marker > 0xEF) return false;        // не е APPn
        return marker != 0xE0 && marker != 0xE2 && marker != 0xEE; // задржи JFIF, ICC, Adobe
    }

    // ---------------- PNG ----------------
    private static final byte[] PNG_SIG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A};

    static byte[] png(byte[] in) {
        if (in.length < 8) return in;
        for (int k = 0; k < 8; k++) if (in[k] != PNG_SIG[k]) return in;
        ByteArrayOutputStream out = new ByteArrayOutputStream(in.length);
        out.write(in, 0, 8);
        int i = 8;
        while (i + 12 <= in.length) {
            long len = ByteBuffer.wrap(in, i, 4).order(ByteOrder.BIG_ENDIAN).getInt() & 0xFFFFFFFFL;
            if (len > in.length - i - 12) return in;
            String type = new String(in, i + 4, 4, StandardCharsets.US_ASCII);
            int total = 12 + (int) len;
            if (!PNG_DROP.contains(type)) {
                out.write(in, i, total);
            }
            i += total;
            if (type.equals("IEND")) return out.toByteArray();
        }
        return in;
    }

    // ---------------- WebP ----------------
    static byte[] webp(byte[] in) {
        if (in.length < 12 || !ascii(in, 0, "RIFF") || !ascii(in, 8, "WEBP")) return in;
        ByteArrayOutputStream body = new ByteArrayOutputStream(in.length);
        int i = 12;
        while (i + 8 <= in.length) {
            String fourcc = new String(in, i, 4, StandardCharsets.US_ASCII);
            long size = ByteBuffer.wrap(in, i + 4, 4).order(ByteOrder.LITTLE_ENDIAN).getInt() & 0xFFFFFFFFL;
            long padded = size + (size & 1);
            if (padded > in.length - i - 8) return in;
            int total = 8 + (int) padded;
            if (fourcc.equals("EXIF") || fourcc.equals("XMP ")) {
                i += total;
                continue;
            }
            if (fourcc.equals("VP8X") && size >= 1) {
                byte[] chunk = new byte[total];
                System.arraycopy(in, i, chunk, 0, total);
                chunk[8] = (byte) (chunk[8] & ~0x0C);   // избриши ги ознаките за EXIF (0x08) и XMP (0x04)
                body.write(chunk, 0, total);
            } else {
                body.write(in, i, total);
            }
            i += total;
        }
        byte[] b = body.toByteArray();
        ByteBuffer out = ByteBuffer.allocate(12 + b.length).order(ByteOrder.LITTLE_ENDIAN);
        out.put("RIFF".getBytes(StandardCharsets.US_ASCII));
        out.putInt(4 + b.length);
        out.put("WEBP".getBytes(StandardCharsets.US_ASCII));
        out.put(b);
        return out.array();
    }

    private static boolean ascii(byte[] in, int offset, String s) {
        for (int k = 0; k < s.length(); k++) if (in[offset + k] != s.charAt(k)) return false;
        return true;
    }
}
