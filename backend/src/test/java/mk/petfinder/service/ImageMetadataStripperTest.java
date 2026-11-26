package mk.petfinder.service;

import org.junit.jupiter.api.Test;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.util.zip.CRC32;

import static org.assertj.core.api.Assertions.assertThat;

class ImageMetadataStripperTest {

    private static final byte[] GPS = "GPSLatitude 41.9981 GPSLongitude 21.4254".getBytes(StandardCharsets.US_ASCII);

    @Test
    void jpegLosesExifButStaysReadable() throws IOException {
        byte[] original = image("jpg");
        byte[] withExif = insertJpegApp1(original);
        assertThat(contains(withExif, GPS)).isTrue();

        byte[] clean = ImageMetadataStripper.strip(withExif, "jpg");

        assertThat(contains(clean, GPS)).isFalse();
        assertThat(clean.length).isEqualTo(original.length);     // ништо друго не е сменето
        assertThat(ImageIO.read(new ByteArrayInputStream(clean))).isNotNull();
    }

    @Test
    void pngLosesTextChunksButStaysReadable() throws IOException {
        byte[] original = image("png");
        byte[] withText = insertPngTextChunk(original);
        assertThat(contains(withText, GPS)).isTrue();

        byte[] clean = ImageMetadataStripper.strip(withText, "png");

        assertThat(contains(clean, GPS)).isFalse();
        assertThat(clean).isEqualTo(original);
        assertThat(ImageIO.read(new ByteArrayInputStream(clean))).isNotNull();
    }

    @Test
    void webpLosesExifChunkAndFlag() {
        byte[] vp8x = chunk("VP8X", new byte[]{0x08, 0, 0, 0, 0, 0, 0, 0, 0, 0});   // EXIF flag on
        byte[] vp8 = chunk("VP8 ", new byte[]{1, 2, 3, 4});
        byte[] exif = chunk("EXIF", GPS);
        byte[] webp = riff(vp8x, vp8, exif);

        byte[] clean = ImageMetadataStripper.strip(webp, "webp");

        assertThat(contains(clean, GPS)).isFalse();
        assertThat(clean[12 + 8] & 0x08).isZero();                                   // flag cleared
        int riffSize = ByteBuffer.wrap(clean, 4, 4).order(ByteOrder.LITTLE_ENDIAN).getInt();
        assertThat(riffSize).isEqualTo(clean.length - 8);
    }

    @Test
    void brokenFileIsReturnedUnchanged() {
        byte[] junk = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0x00, 0x01};
        assertThat(ImageMetadataStripper.strip(junk, "jpg")).isEqualTo(junk);
    }

    // ---------- helpers ----------

    private static byte[] image(String format) throws IOException {
        BufferedImage img = new BufferedImage(8, 8, BufferedImage.TYPE_INT_RGB);
        img.setRGB(1, 1, 0xF26B3A);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(img, format, out);
        return out.toByteArray();
    }

    private static byte[] insertJpegApp1(byte[] jpeg) {
        byte[] payload = concat("Exif\0\0".getBytes(StandardCharsets.US_ASCII), GPS);
        int len = payload.length + 2;
        byte[] seg = concat(new byte[]{(byte) 0xFF, (byte) 0xE1, (byte) (len >> 8), (byte) len}, payload);
        return concat(new byte[]{jpeg[0], jpeg[1]}, seg, slice(jpeg, 2, jpeg.length));
    }

    private static byte[] insertPngTextChunk(byte[] png) {
        byte[] type = "tEXt".getBytes(StandardCharsets.US_ASCII);
        byte[] data = concat("Comment\0".getBytes(StandardCharsets.US_ASCII), GPS);
        CRC32 crc = new CRC32();
        crc.update(type);
        crc.update(data);
        byte[] chunk = ByteBuffer.allocate(12 + data.length)
                .putInt(data.length).put(type).put(data).putInt((int) crc.getValue()).array();
        int afterIhdr = 8 + 12 + 13;
        return concat(slice(png, 0, afterIhdr), chunk, slice(png, afterIhdr, png.length));
    }

    private static byte[] chunk(String fourcc, byte[] data) {
        int padded = data.length + (data.length & 1);
        ByteBuffer b = ByteBuffer.allocate(8 + padded).order(ByteOrder.LITTLE_ENDIAN);
        b.put(fourcc.getBytes(StandardCharsets.US_ASCII)).putInt(data.length).put(data);
        return b.array();
    }

    private static byte[] riff(byte[]... chunks) {
        byte[] body = concat(chunks);
        ByteBuffer b = ByteBuffer.allocate(12 + body.length).order(ByteOrder.LITTLE_ENDIAN);
        b.put("RIFF".getBytes(StandardCharsets.US_ASCII)).putInt(4 + body.length)
                .put("WEBP".getBytes(StandardCharsets.US_ASCII)).put(body);
        return b.array();
    }

    private static byte[] concat(byte[]... parts) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        for (byte[] p : parts) out.writeBytes(p);
        return out.toByteArray();
    }

    private static byte[] slice(byte[] a, int from, int to) {
        byte[] r = new byte[to - from];
        System.arraycopy(a, from, r, 0, r.length);
        return r;
    }

    private static boolean contains(byte[] hay, byte[] needle) {
        outer:
        for (int i = 0; i + needle.length <= hay.length; i++) {
            for (int j = 0; j < needle.length; j++) if (hay[i + j] != needle[j]) continue outer;
            return true;
        }
        return false;
    }
}
