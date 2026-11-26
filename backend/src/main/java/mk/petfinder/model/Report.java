package mk.petfinder.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import mk.petfinder.model.enums.PetSize;
import mk.petfinder.model.enums.ReportStatus;
import mk.petfinder.model.enums.ReportType;
import mk.petfinder.model.enums.Species;

import java.time.Instant;

/**
 * Пријава за изгубен или пронајден миленик.
 * Колоната embedding (vector) намерно не е мапирана тука; со неа работи MatchingService преку SQL.
 */
@Entity
@Table(name = "reports")
@Getter
@Setter
@NoArgsConstructor
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private ReportType type;

    /** Име на миленикот (опционално, обично само кај изгубени). */
    @Column(length = 50)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Species species;

    @Column(length = 100)
    private String breed;

    /** Во базата: бои одделени со запирка, пр. „бела, кафеава“. Во API-то е листа. */
    @Column(length = 255)
    private String colors;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private PetSize size;

    @Column(columnDefinition = "text")
    private String features;

    @Column(columnDefinition = "text")
    private String description;

    /** „Дополнителни информации“ (пр. „се плаши од гласни звуци“). Не учествува во поклопувањата. */
    @Column(length = 500)
    private String notes;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(nullable = false)
    private Double lat;

    @Column(nullable = false)
    private Double lng;

    @Column(length = 255)
    private String address;

    /** Кога е изгубено / пронајдено. */
    @Column(name = "event_date", nullable = false)
    private Instant eventDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private ReportStatus status = ReportStatus.ACTIVE;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
        if (status == null) status = ReportStatus.ACTIVE;
    }
}
