package mk.petfinder.service;

import org.springframework.web.util.HtmlUtils;

/**
 * Изгледот на email известувањата: HTML (со копче) и обичен текст за програмите што не прикажуваат HTML.
 * Стиловите се inline, бидејќи Gmail/Outlook не читаат CSS од &lt;style&gt;.
 * Сите вредности се escape-нуваат: името на миленикот го пишува корисникот.
 */
final class EmailTemplate {

    private static final String BRAND = "#F26B3A";

    private EmailTemplate() {
    }

    static String text(String name, String message, String link) {
        return "Здраво " + name + ",\n\n"
                + message + "\n\n"
                + "Погледнете ја пријавата: " + link + "\n\n"
                + "Шапа 🐾\n"
                + "Го добивте ова известување затоа што имате пријава на Шапа.";
    }

    static String html(String name, String message, String link) {
        String n = HtmlUtils.htmlEscape(name);
        String m = HtmlUtils.htmlEscape(message);
        String l = HtmlUtils.htmlEscape(link);
        return """
                <!doctype html>
                <html lang="mk">
                <body style="margin:0;padding:0;background:#F4F5F7;font-family:Arial,Helvetica,sans-serif;color:#16171B;">
                  <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="background:#F4F5F7;padding:24px 12px;">
                    <tr><td align="center">
                      <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border-radius:16px;">
                        <tr><td style="padding:24px 28px 8px;font-size:20px;font-weight:700;">🐾 Шапа</td></tr>
                        <tr><td style="padding:8px 28px 0;font-size:16px;">Здраво %s,</td></tr>
                        <tr><td style="padding:12px 28px 0;font-size:16px;line-height:1.5;">%s</td></tr>
                        <tr><td style="padding:24px 28px;">
                          <a href="%s" style="display:inline-block;background:%s;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:16px;padding:12px 24px;border-radius:12px;">Погледнете ја пријавата</a>
                        </td></tr>
                        <tr><td style="padding:0 28px 24px;font-size:12px;color:#5F6368;line-height:1.5;">
                          Ако копчето не работи, отворете: <a href="%s" style="color:#5F6368;">%s</a><br>
                          Го добивте ова известување затоа што имате пријава на Шапа.
                        </td></tr>
                      </table>
                    </td></tr>
                  </table>
                </body>
                </html>
                """.formatted(n, m, l, BRAND, l, l);
    }
}
