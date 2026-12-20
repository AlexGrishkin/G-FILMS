- Тема 5: таблица фильмов.

- Таблица — это как Excel-лист внутри базы: колонки задают форму одной записи, строки — сами фильмы. Сервис сейчас хранит объекты с полями id, name, и по желанию description, releaseYear. В PostgreSQL те же поля станут колонками.

- Сейчас важно создать пустую таблицу. Данные можно вставить следом. Имена колонок лучше писать латиницей в snake_case: release_year вместо releaseYear. Для id возьмём целое число, которое база умеет выдавать сама: тип GENERATED ... AS IDENTITY или проще для старта SERIAL. Пока достаточно понимать: id будет числом 1, 2, 3, без ручного ввода при добавлении.

- SQL для создания таблицы:


CREATE TABLE films (
id SERIAL PRIMARY KEY,
name TEXT NOT NULL,
description TEXT,
release_year TEXT
);
- Коротко по словам. CREATE TABLE films — создать таблицу films. SERIAL — целое число с автоувеличением. PRIMARY KEY — уникальный идентификатор строки. TEXT — текст. NOT NULL — имя обязательно. description и release_year без NOT NULL — можно пустыми.

- Один шаг. Снова зайди в базу:


- docker exec -it g-films-db psql -U postgres -d g_films
- Вставь команду CREATE TABLE целиком, с ; в конце. Если таблица создалась, psql напишет CREATE TABLE. Потом выполни \dt — это список таблиц. Напиши, что увидел.

- Следующий маленький шаг — положить две строки, как раньше в массиве сервиса. SQL:


- INSERT INTO films (name) VALUES ('Рембо');
- INSERT INTO films (name) VALUES ('Terminator');
- id не указываем: его выдаст SERIAL. Потом проверка:


- SELECT * FROM films;

- Тема 6 — связать Nest с этой базой. Сейчас массив в FilmsService и таблица в Docker живут отдельно. Нужно, чтобы getFilms и getFilm спрашивали PostgreSQL.

- Для этого Nest должен знать, куда подключаться. Это обычно одна строка с адресом:

- хост: localhost — база на твоей машине через проброшенный порт
- порт: 5432
- пользователь: postgres
- пароль: тот, что задал при docker run
- имя базы: g_films
- Плюс в проект ставят библиотеку-клиент. Она из Node отправляет SQL в PostgreSQL. По стеку ORM пока не берём, подойдёт простой клиент вроде pg. Пароль в код лучше не вшивать — вынесем в переменные окружения, когда дойдём до установки.


- pg — клиентская библиотека (драйвер) PostgreSQL, через которую приложение отправляет SQL-запросы на сервер базы данных.
- Сейчас важно только понять цепочку: Nest → клиент pg → localhost:5432 → база g_films → таблица films.

- Плейсхолдеров не «много видов». Это просто нумерованные места в тексте запроса: $1, $2, $3… 
- Номер — позиция в массиве значений, который передаёшь вторым аргументом в query.

- await this.pool.query(
- 'SELECT ... FROM films WHERE id = $1 AND name = $2',
- [id, name],
- );

- Новое необязательное текстовое поле добавляют так:
- ALTER TABLE films ADD COLUMN poster_url TEXT;

- \d films - проверить структуру таблицы

- Новая таблица для кадров для фильма
  CREATE TABLE film_images (
  id SERIAL PRIMARY KEY,
  film_id INTEGER NOT NULL REFERENCES films(id),
  image_url TEXT NOT NULL,
  sort_order INTEGER
  );
  REFERENCES films(id) — связь: этот film_id должен существовать в films. 

- Новая таблица для юзеров
- VARCHAR(n)	Строка переменной длины
- UNIQUE	Уникальность значений

  CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL
  );

Таблица не создалась, потому что не хватило ; в конце.

В psql приглашение g_films-# (с дефисом) значит: «команда ещё не закончена, жду продолжения». \dt в таком режиме не создаёт таблицу — поэтому в списке только films и film_images.

Сделай так:

Нажми Ctrl+C, чтобы сбросить незакрытый ввод (приглашение снова станет g_films=#).
Вставь CREATE TABLE целиком и с точкой с запятой в конце:

Когда появится g_films=#, выполни:
посмотреть что в таблице
SELECT * FROM users;

\d genres
Проверить структуру таблицы

Можно и так, и так. Для новой таблицы проще сразу при создании: ограничение появится вместе с колонками, и пустая таблица сразу не примет повтор пары.

Прямо в CREATE TABLE уникальность пары пишут отдельной строкой после колонок, например:

UNIQUE (user_id, genre_id)
Если таблица уже создана без этого правила, его добавляют второй командой:

ALTER TABLE users_genres
ADD UNIQUE (user_id, genre_id);
ALTER TABLE меняет уже существующую таблицу. ADD UNIQUE вешает запрет на повтор пары. Если в таблице уже есть две одинаковые пары, такая команда не выполнится, пока дубли не уберёшь. Пока таблица новая и пустая, оба пути безопасны.

CREATE TABLE users_genres (
id SERIAL PRIMARY KEY,
user_id INTEGER NOT NULL REFERENCES users(id),
genre_id INTEGER NOT NULL REFERENCES genres(id),
UNIQUE (user_id, genre_id)
);
