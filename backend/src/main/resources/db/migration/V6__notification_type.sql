-- V6: вид на известување, за frontend-от да знае дали е „Можно поклопување“ или „Поклопувањето е потврдено“
-- (и да го прикаже на избраниот јазик, наместо македонската порака).

ALTER TABLE notifications ADD COLUMN type VARCHAR(20) NOT NULL DEFAULT 'NEW_MATCH';

-- Постојните известувања за потврда ги препознаваме по почетокот на пораката
UPDATE notifications SET type = 'MATCH_CONFIRMED' WHERE message LIKE 'Поклопувањето е потврдено%';

ALTER TABLE notifications ADD CONSTRAINT notifications_type_check CHECK (type IN ('NEW_MATCH', 'MATCH_CONFIRMED'));
