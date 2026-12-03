package mk.petfinder.service;

import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.javamail.JavaMailSender;

import java.util.Properties;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Изгледот, насловот и праќањето на email, без вистински SMTP. */
class EmailTest {

    @Test
    void htmlEscapesWhatUsersTyped() {
        String html = EmailTemplate.html("<b>Ана</b>", "Можно поклопување за <script>x</script>", "http://localhost:5173/reports/5");
        assertThat(html)
                .doesNotContain("<script>", "<b>Ана</b>")
                .contains("&lt;script&gt;", "&lt;b&gt;Ана&lt;/b&gt;", "href=\"http://localhost:5173/reports/5\"");
    }

    @Test
    void textVersionHasTheLink() {
        assertThat(EmailTemplate.text("Ана", "Порака", "http://x/reports/5"))
                .contains("Здраво Ана,", "Порака", "http://x/reports/5");
    }

    @Test
    void subjectIsTheFirstPartOfTheMessage() {
        assertThat(NotificationService.subject("Можно поклопување за Макс (91%): Пронајдено куче 850 m од вашата пријава, денес"))
                .isEqualTo("Шапа: Можно поклопување за Макс (91%)");
        assertThat(NotificationService.subject("Поклопувањето е потврдено! Контактирајте се за кучето."))
                .isEqualTo("Шапа: Поклопувањето е потврдено");
    }

    @Test
    void adjectiveAgreesWithTheSpecies() {
        assertThat(NotificationService.withState(mk.petfinder.model.enums.Species.DOG, true)).isEqualTo("Пронајдено куче");
        assertThat(NotificationService.withState(mk.petfinder.model.enums.Species.CAT, true)).isEqualTo("Пронајдена мачка");
        assertThat(NotificationService.withState(mk.petfinder.model.enums.Species.CAT, false)).isEqualTo("Изгубена мачка");
        assertThat(NotificationService.withState(mk.petfinder.model.enums.Species.OTHER, false)).isEqualTo("Изгубен миленик");
    }

    @Test
    void withoutSmtpNothingIsSent() {
        ObjectProvider<JavaMailSender> none = provider(null);
        new MailService(none, "", "").send("ana@example.com", "Шапа: тест", "текст", "<p>html</p>");
        // нема исклучок, само ред во логот
    }

    @Test
    void redirectSendsToTheDemoAddressAndKeepsTheRealRecipientInTheSubject() throws Exception {
        JavaMailSender sender = mock(JavaMailSender.class);
        when(sender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));

        new MailService(provider(sender), "shapa@gmail.com", "demo@gmail.com")
                .send("ana@example.com", "Шапа: тест", "текст", "<p>html</p>");

        ArgumentCaptor<MimeMessage> sent = ArgumentCaptor.forClass(MimeMessage.class);
        verify(sender).send(sent.capture());
        MimeMessage msg = sent.getValue();
        assertThat(msg.getAllRecipients()).extracting(Object::toString).containsExactly("demo@gmail.com");
        assertThat(msg.getSubject()).isEqualTo("Шапа: тест [за ana@example.com]");
        assertThat(msg.getFrom()[0].toString()).contains("shapa@gmail.com");
    }

    @Test
    void withoutRedirectSendsToTheUser() throws Exception {
        JavaMailSender sender = mock(JavaMailSender.class);
        when(sender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));

        new MailService(provider(sender), "", "").send("ana@example.com", "Шапа: тест", "текст", "<p>html</p>");

        ArgumentCaptor<MimeMessage> sent = ArgumentCaptor.forClass(MimeMessage.class);
        verify(sender).send(sent.capture());
        assertThat(sent.getValue().getAllRecipients()).extracting(Object::toString).containsExactly("ana@example.com");
        assertThat(sent.getValue().getSubject()).isEqualTo("Шапа: тест");
        verify(sender, never()).send(any(org.springframework.mail.SimpleMailMessage.class));
    }

    @SuppressWarnings("unchecked")
    private static ObjectProvider<JavaMailSender> provider(JavaMailSender sender) {
        ObjectProvider<JavaMailSender> p = mock(ObjectProvider.class);
        when(p.getIfAvailable()).thenReturn(sender);
        return p;
    }
}
