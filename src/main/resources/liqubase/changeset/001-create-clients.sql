CREATE TABLE clients (
                         id BIGSERIAL PRIMARY KEY,
                         name VARCHAR(255) NOT NULL,
                         comment VARCHAR(255) NOT NULL,
                         phone VARCHAR(255),
                         birth_date DATE,
                         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                         last_visit_date TIMESTAMP,
                         user_id BIGINT,
                         username VARCHAR(255)
);

INSERT INTO clients (name, comment, birth_date) VALUES
                                                    ('Иван Иванов', '10мм по бокам', '1990-05-15'),
                                                    ('Мария Петрова', 'Каре до плеч', '1985-11-23'),
                                                    ('Алексей Сидоров', 'Лысо наголо', '1995-03-08'),
                                                    ('Елена Смирнова', 'Окрашивание в блонд', '1992-09-30'),
                                                    ('Дмитрий Козлов', 'Стрижка + борода', '1988-07-12'),
                                                    ('Ольга Новикова', 'Вечерняя укладка', '1993-12-05'),
                                                    ('Сергей Волков', 'Под насадку 6мм', '1980-02-28'),
                                                    ('Анна Морозова', 'Мелирование', '1998-06-19'),
                                                    ('Павел Зайцев', 'Детская стрижка', '1991-10-11'),
                                                    ('Татьяна Лебедева', 'Мужская классика', '1987-04-25');