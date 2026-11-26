-- V4: „Дополнителни информации“ од корисникот, одделно од описот (кој може да го пополни AI).
ALTER TABLE reports ADD COLUMN notes VARCHAR(500);
