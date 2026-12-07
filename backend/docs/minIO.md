- docker run -d --name g-films-minio -p 9000:9000 -p 9001:9001 -e MINIO_ROOT_USER=g-films -e MINIO_ROOT_PASSWORD=kvgyzqk1996 pgsty/silo server /data --console-address ":9001"

- pgsty/silo — поддерживаемый форк MinIO с тем же S3-API. Для Nest потом почти ничего не меняется: те же endpoint, bucket, ключи. 
- Переменные MINIO_ROOT_USER и MINIO_ROOT_PASSWORD он тоже понимает. Внутри команда сервера — silo server, не minio server.


- docker run -d --name g-films-minio -p 9000:9000 -p 9001:9001 -e MINIO_ROOT_USER=твой_логин -e MINIO_ROOT_PASSWORD=твой_пароль pgsty/silo server /data --console-address ":9001"
- Имя контейнера можно оставить g-films-minio: для нас это всё ещё «хранилище картинок», просто другой образ. Пароль снова не короче 8 символов.

- Один шаг. Запусти эту команду со своим логином и паролем. Если в Containers уже есть битый/созданный g-films-minio от прошлой попытки — сначала удали его корзиной в Docker Desktop, потом запускай снова. Потом открой http://localhost:9001 и напиши, пустила ли консоль.

- Сначала настройки в .env, без кода. Добавь в backend/.env (логин и пароль — те же, что при docker run для Silo):


- S3_ENDPOINT=localhost
- S3_PORT=9000
- S3_ACCESS_KEY=твой_логин
- S3_SECRET_KEY=твой_пароль
- S3_BUCKET=posters
- S3_USE_SSL=false
- Зачем такие имена. S3_ — потому что API хранилища совместим с S3: и MinIO, и Silo понимают один и тот же стиль доступа. ENDPOINT и PORT — куда стучится Nest. ACCESS_KEY / SECRET_KEY — логин и пароль хранилища. BUCKET — корзина posters. USE_SSL=false — локально без HTTPS.

- Следующий шаг — библиотека в Nest, которая умеет говорить с S3-совместимым хранилищем.

- Два распространённых варианта:

- пакет minio — клиент именно под MinIO;
- @aws-sdk/client-s3 — официальный клиент Amazon S3, работает и с MinIO/Silo через свой endpoint.
- Для учебного проекта возьмём @aws-sdk/client-s3: тот же API пригодится, если потом сменишь хранилище на другое S3-совместимое. Silo как раз такое.

- Из папки backend:


- npm install @aws-sdk/client-s3
