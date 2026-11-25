-- V2: пробни податоци за развој (Скопје). Лозинката на двата демо корисници е: demo1234
-- Датумите се релативни на моментот на миграција, за пријавите да изгледаат свежи.

INSERT INTO users (name, email, password_hash, phone) VALUES
    ('Ана Демо',   'ana@example.com',   '$2a$10$bd8MvH98WWbFfDGtytbVie3Ex0kqSizFPOVZC1JOHlw9UK/SySmWW', '+389 70 111 222'),
    ('Марко Демо', 'marko@example.com', '$2a$10$bd8MvH98WWbFfDGtytbVie3Ex0kqSizFPOVZC1JOHlw9UK/SySmWW', '+389 71 333 444');

INSERT INTO reports (user_id, type, species, breed, colors, size, features, description, lat, lng, address, event_date, status)
SELECT u.id, v.type, v.species, v.breed, v.colors, v.size, v.features, v.description, v.lat, v.lng, v.address,
       now() - v.ago, v.status
FROM (VALUES
    ('ana@example.com',   'LOST',  'DOG',   'Бигл',                    'бела, кафеава, црна', 'MEDIUM', 'црвен оков со жолт медалјон, бела дамка на гради',
     'Чарли избега кај паркот кај Градски ѕид. Се плаши од гласни звуци, реагира на името.', 41.9985, 21.4040, 'Карпош 2, Скопје', interval '2 hours', 'ACTIVE'),
    ('marko@example.com', 'FOUND', 'DOG',   'Бигл (претпоставка)',     'бела, кафеава',       'MEDIUM', 'црвен оков, без медалјон',
     'Најдено куче во дворот на зграда, мирно и пријателско.', 42.0042, 21.4101, 'Карпош 4, Скопје', interval '1 day', 'ACTIVE'),
    ('marko@example.com', 'FOUND', 'CAT',   'Британска краткодлака',   'сива',                'MEDIUM', 'зелени очи',
     'Сива мачка седи пред влезот веќе два дена.', 41.9960, 21.4316, 'Центар, Скопје', interval '35 minutes', 'ACTIVE'),
    ('ana@example.com',   'LOST',  'CAT',   'Домашна',                 'риѓа, бела',          'SMALL',  'бел врв на опашката',
     'Мики излезе низ прозорецот и не се врати.', 42.0105, 21.3640, 'Ѓорче Петров, Скопје', interval '1 day 4 hours', 'ACTIVE'),
    ('marko@example.com', 'FOUND', 'DOG',   'Лабрадор',                'жолта',               'LARGE',  'син оков',
     'Голем жолт лабрадор, многу пријателски, без медалјон.', 41.9875, 21.4620, 'Аеродром, Скопје', interval '5 hours', 'ACTIVE'),
    ('ana@example.com',   'LOST',  'DOG',   'Мешанец',                 'кафеава, црна',       'MEDIUM', 'исечено уво',
     'Бонго, мешанец, носи син оков.', 41.9790, 21.4420, 'Кисела Вода, Скопје', interval '2 days', 'ACTIVE'),
    ('marko@example.com', 'FOUND', 'DOG',   'Сибирски хаски',          'сива, бела',          'LARGE',  'сини очи',
     'Хаски со сини очи шета сам покрај Вардар.', 42.0060, 21.4410, 'Чаир, Скопје', interval '3 days', 'ACTIVE'),
    ('ana@example.com',   'LOST',  'OTHER', 'Папагал (тигрица)',       'зелена, жолта',       'SMALL',  'зборува „Здраво“',
     'Избега од кафезот на балконот.', 41.9930, 21.4180, 'Дебар Маало, Скопје', interval '6 hours', 'ACTIVE'),
    ('marko@example.com', 'LOST',  'CAT',   'Персиска',                'бела',                'MEDIUM', 'долго крзно, розов оков',
     'Снежана, бела персиска мачка.', 42.0180, 21.4060, 'Влае, Скопје', interval '12 days', 'ACTIVE'),
    ('ana@example.com',   'LOST',  'DOG',   'Пудлица',                 'бела',                'SMALL',  'потстрижена',
     'Пронајдена и вратена дома. Ви благодариме!', 41.9950, 21.4250, 'Центар, Скопје', interval '20 days', 'RESOLVED')
) AS v(email, type, species, breed, colors, size, features, description, lat, lng, address, ago, status)
JOIN users u ON u.email = v.email;
