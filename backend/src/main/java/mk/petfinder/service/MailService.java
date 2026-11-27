package mk.petfinder.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;

/**
 * Праќа email во позадина (HTML + обичен текст). Ако spring.mail.host не е поставен
 * (нема email во application-local.yml), JavaMailSender не постои и email-от само се запишува во логот.
 * app.mail.redirect-to (опционално): за развој и демо, сите email-ови одат на таа адреса,
 * бидејќи демо корисниците имаат измислени адреси (@example.com).
 */
@Slf4j
@Service
public class MailService {

    private final ObjectProvider<JavaMailSender> mailSender;
    private final String from;
    private final String redirectTo;

    public MailService(ObjectProvider<JavaMailSender> mailSender,
                       @Value("${app.mail.from:${spring.mail.username:}}") String from,
                       @Value("${app.mail.redirect-to:}") String redirectTo) {
        this.mailSender = mailSender;
        this.from = from;
        this.redirectTo = redirectTo;
    }

    @Async
    public void send(String to, String subject, String text, String html) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            log.info("Email не е поставен; прескокнато: до={} наслов=„{}“", to, subject);
            return;
        }
        boolean redirected = !redirectTo.isBlank();
        String recipient = redirected ? redirectTo : to;
        try {
            MimeMessage msg = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, StandardCharsets.UTF_8.name());
            if (!from.isBlank()) {
                helper.setFrom(from, "Шапа");
            }
            helper.setTo(recipient);
            helper.setSubject(redirected ? subject + " [за " + to + "]" : subject);
            helper.setText(text, html);
            sender.send(msg);
            log.info("Email испратен: до={}{} наслов=„{}“", recipient, redirected ? " (наместо " + to + ")" : "", subject);
        } catch (MailException | MessagingException | UnsupportedEncodingException e) {
            // email-от е дополнителен: известувањето во апликацијата е веќе зачувано
            log.warn("Email до {} не е испратен: {}", recipient, e.getMessage());
        }
    }
}
