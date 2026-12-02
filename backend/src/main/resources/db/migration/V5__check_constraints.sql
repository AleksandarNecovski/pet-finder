-- V5: базата сама ги одбива вредностите што Java enum-ите не ги познаваат,
-- исто како што V1 веќе прави за reports.type, reports.status и matches.status.
-- Пред ова, грешка во кодот или рачен INSERT можеше да запише пр. species = 'FISH',
-- а потоа читањето на таа пријава паѓаше со 500.

ALTER TABLE reports
    ADD CONSTRAINT reports_species_check CHECK (species IN ('DOG', 'CAT', 'OTHER')),
    ADD CONSTRAINT reports_size_check    CHECK (size IS NULL OR size IN ('SMALL', 'MEDIUM', 'LARGE')),
    ADD CONSTRAINT reports_lat_check     CHECK (lat BETWEEN -90 AND 90),
    ADD CONSTRAINT reports_lng_check     CHECK (lng BETWEEN -180 AND 180);

ALTER TABLE matches
    ADD CONSTRAINT matches_different_reports_check CHECK (lost_report_id <> found_report_id),
    ADD CONSTRAINT matches_score_check             CHECK (score BETWEEN 0 AND 1),
    ADD CONSTRAINT matches_distance_check          CHECK (distance_m >= 0);
