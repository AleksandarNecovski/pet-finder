-- V7: демо поклопувања и известувања, за ѕвончето и „Можни поклопувања“ да не се празни уште на почеток.
-- Демо пријавите немаат embedding (нема AI клуч при миграција), па поклопувањата се внесуваат директно.
-- Најава: ana@example.com / marko@example.com, лозинка demo1234 (V2).

-- Две нови пријави, за поклопувања со постојните изгубени миленици
INSERT INTO reports (user_id, type, species, breed, colors, size, features, description, lat, lng, address, event_date, status)
SELECT u.id, v.type, v.species, v.breed, v.colors, v.size, v.features, v.description, v.lat, v.lng, v.address, now() - v.ago, 'ACTIVE'
FROM (VALUES
    ('marko@example.com', 'FOUND', 'CAT', 'Домашна', 'риѓа, бела', 'SMALL', 'бел врв на опашката',
     'Риѓа мачка со бел врв на опашката се крие под автомобил на паркингот.', 42.0150, 21.3700, 'Ѓорче Петров, Скопје', interval '20 hours'),
    ('ana@example.com', 'FOUND', 'CAT', 'Персиска', 'бела', 'MEDIUM', 'долго крзно, розов оков',
     'Бела мачка со долго крзно и розов оков, многу питома.', 42.0215, 21.3985, 'Влае, Скопје', interval '10 days')
) AS v(email, type, species, breed, colors, size, features, description, lat, lng, address, ago)
JOIN users u ON u.email = v.email;

-- Поклопувања: Чарли ↔ пронајден бигл, Мики ↔ пронајдена риѓа мачка (нови), Снежана ↔ пронајдена персиска (потврдено)
WITH pairs (lost_breed, lost_owner, found_breed, found_owner, score, status, ago) AS (
    VALUES ('Бигл',     'ana@example.com',   'Бигл (претпоставка)', 'marko@example.com', 0.88, 'NEW',       interval '20 hours'),
           ('Домашна',  'ana@example.com',   'Домашна',             'marko@example.com', 0.91, 'NEW',       interval '19 hours'),
           ('Персиска', 'marko@example.com', 'Персиска',            'ana@example.com',   0.93, 'CONFIRMED', interval '9 days')
), ids AS (
    SELECT l.id AS lost_id, f.id AS found_id, p.score, p.status, p.ago,
           -- растојание во метри (haversine)
           2 * 6371000 * asin(sqrt(power(sin(radians(f.lat - l.lat) / 2), 2)
               + cos(radians(l.lat)) * cos(radians(f.lat)) * power(sin(radians(f.lng - l.lng) / 2), 2))) AS distance_m
    FROM pairs p
    JOIN users lu ON lu.email = p.lost_owner
    JOIN users fu ON fu.email = p.found_owner
    JOIN reports l ON l.user_id = lu.id AND l.type = 'LOST'  AND l.breed = p.lost_breed
    JOIN reports f ON f.user_id = fu.id AND f.type = 'FOUND' AND f.breed = p.found_breed
)
INSERT INTO matches (lost_report_id, found_report_id, score, distance_m, status, created_at)
SELECT lost_id, found_id, score, round(distance_m), status, now() - ago FROM ids
ON CONFLICT (lost_report_id, found_report_id) DO NOTHING;

-- Известувања „Можно поклопување“ до двајцата, во истиот формат како NotificationService
WITH m AS (
    SELECT m.id, m.score, m.distance_m, m.status, m.created_at,
           l.user_id AS lost_user, l.name AS lost_name, l.species AS lost_species, l.event_date AS lost_date,
           f.user_id AS found_user, f.species AS found_species, f.event_date AS found_date,
           CASE WHEN m.distance_m < 1000 THEN round(m.distance_m) || ' m'
                ELSE to_char(m.distance_m / 1000, 'FM990.0') || ' km' END AS dist,
           round(m.score * 100) || '%' AS pct
    FROM matches m
    JOIN reports l ON l.id = m.lost_report_id
    JOIN reports f ON f.id = m.found_report_id
    JOIN users lu ON lu.id = l.user_id
    WHERE lu.email IN ('ana@example.com', 'marko@example.com')
      AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.match_id = m.id)
), word AS (
    SELECT m.*,
           CASE found_species WHEN 'DOG' THEN 'Пронајдено куче' WHEN 'CAT' THEN 'Пронајдена мачка' ELSE 'Пронајден миленик' END AS found_word,
           CASE lost_species  WHEN 'DOG' THEN 'Изгубено куче' WHEN 'CAT' THEN 'Изгубена мачка' ELSE 'Изгубен миленик' END AS lost_word,
           CASE lost_species  WHEN 'DOG' THEN 'кучето' WHEN 'CAT' THEN 'мачката' ELSE 'миленикот' END AS lost_word_the
    FROM m
)
INSERT INTO notifications (user_id, match_id, type, message, is_read, created_at)
SELECT lost_user, id, 'NEW_MATCH',
       'Можно поклопување' || COALESCE(' за ' || lost_name, '') || ' (' || pct || '): ' || found_word || ' '
           || dist || ' од вашата пријава',
       status = 'CONFIRMED', created_at
FROM word
UNION ALL
SELECT found_user, id, 'NEW_MATCH',
       'Можно поклопување (' || pct || '): ' || lost_word || ' ' || dist || ' од местото каде го најдовте',
       status = 'CONFIRMED', created_at
FROM word
UNION ALL
-- потврдено од сопственикот на изгубениот миленик → известување до тој што го нашол
SELECT found_user, id, 'MATCH_CONFIRMED',
       'Поклопувањето е потврдено! Контактирајте се за ' || lost_word_the || '.',
       false, created_at + interval '2 hours'
FROM word
WHERE status = 'CONFIRMED';
