CREATE TABLE services (
                          id SERIAL PRIMARY KEY,
                          service_name VARCHAR(255) NOT NULL,
                          price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
                          estimated_duration INTERVAL,
                          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                          created_by VARCHAR(100), -- Имя пользователя вместо ссылки на таблицу
                          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                          updated_by VARCHAR(100),
                          is_active BOOLEAN DEFAULT TRUE,
                          description TEXT
);

INSERT INTO services (service_name, price, estimated_duration, description, created_by, updated_by)
VALUES
-- Мужские стрижки
('Мужская стрижка', 800.00, '45 minutes', 'Классическая мужская стрижка с оформлением', 1, 1),
('Мужская стрижка машинкой', 500.00, '30 minutes', 'Стрижка машинкой с выбором насадки', 1, 2),
('Моделирование бороды', 600.00, '30 minutes', 'Стрижка и оформление бороды', 2, 1),
('Мужская стрижка + борода', 1200.00, '1 hour', 'Комплекс: стрижка и оформление бороды', 1, 2),

-- Женские стрижки
('Женская стрижка', 1500.00, '1 hour', 'Женская стрижка с укладкой', 2, 2),
('Стрижка челки', 300.00, '15 minutes', 'Коррекция и стрижка челки', 2, 1),
('Креативная стрижка', 2500.00, '1 hour 30 minutes', 'Авторская стрижка по индивидуальному дизайну', 1, 2),
('Детская стрижка (до 10 лет)', 700.00, '40 minutes', 'Стрижка для детей с игровой атмосферой', 2, 2),

-- Окрашивание
('Окрашивание волос', 3000.00, '2 hours', 'Полное окрашивание волос', 1, 1),
('Мелирование', 4000.00, '2 hours 30 minutes', 'Частичное или полное мелирование', 2, 2),
('Тонирование', 1500.00, '1 hour', 'Тонирование волос без аммиака', 1, 2),
('Окрашивание корней', 2000.00, '1 hour 30 minutes', 'Окрашивание отросших корней', 2, 1);