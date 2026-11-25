-- V3: име на миленикот (опционално; обично го има само кај изгубени миленици).
-- Името не учествува во барањето поклопувања: кој нашол миленик не знае како се вика.

ALTER TABLE reports ADD COLUMN name VARCHAR(50);

-- Имиња за изгубените демо миленици од V2
UPDATE reports SET name = 'Чарли'   WHERE type = 'LOST' AND breed = 'Бигл';
UPDATE reports SET name = 'Мики'    WHERE type = 'LOST' AND breed = 'Домашна';
UPDATE reports SET name = 'Бонго'   WHERE type = 'LOST' AND breed = 'Мешанец';
UPDATE reports SET name = 'Коко'    WHERE type = 'LOST' AND breed = 'Папагал (тигрица)';
UPDATE reports SET name = 'Снежана' WHERE type = 'LOST' AND breed = 'Персиска';
UPDATE reports SET name = 'Лаки'    WHERE type = 'LOST' AND breed = 'Пудлица';
