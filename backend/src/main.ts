import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import session from 'express-session';
import { createClient } from 'redis';
import { RedisStore } from 'connect-redis';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // разрешаем фронту получать ответы на этот адрес nvm
  app.enableCors({
    origin: 'http://localhost:3001',
    //   В CORS credentials: true значит: разрешить браузеру работать с «учётными»
    // данными на кросс-доменных запросах — cookie, HTTP Auth, клиентские TLS-сертификаты.
    credentials: true, // для cookie-сессий сразу лучше так
  });
  // trust proxy: 1 — перед приложением один прокси (на VPS это будет Caddy/Nginx).
  // Без этой настройки Nest видит IP прокси, а не пользователя, и может не понять, что снаружи был HTTPS.
  // На localhost прокси обычно нет, поэтому сейчас настройка почти ничего не меняет.
  app.set('trust proxy', 1);

  // SESSION_SECRET в .env — секрет для подписи cookie; без него не стартуем.
  if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is not set');
  }

  const redisClient = createClient({
    socket: {
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
    },
    password: process.env.REDIS_PASSWORD,
  });

  await redisClient.connect();

  const redisStore = new RedisStore({ client: redisClient });

  // express-session — включили сессии: сервер помнит пользователя, браузеру даёт httpOnly cookie.
  app.use(
    session({
      // secret — ключ сервера для подписи cookie. По подписи проверяем, что cookie не подменили.
      secret: process.env.SESSION_SECRET,
      // resave: false — не перезаписывать сессию в хранилище на каждом запросе, если она не менялась.
      resave: false,
      // saveUninitialized: false — не создавать пустую сессию и cookie, пока в сессию ничего не записали.
      // Новая сессия появится после логина, когда положим userId.
      saveUninitialized: false,
      rolling: true,
      store: redisStore,
      cookie: {
        // httpOnly: true — JavaScript на странице не может прочитать cookie. Браузер сам отправит её с запросом.
        httpOnly: true,
        // sameSite: 'lax' — cookie уходит со своего сайта и при обычном переходе по ссылке.
        // С чужого сайта браузер не отправит её в скрытом POST-запросе.
        sameSite: 'lax',
        // secure: false — cookie можно слать по HTTP. На localhost так и нужно.
        // На VPS с HTTPS поставить true: тогда браузер отправит cookie только по HTTPS.
        secure: false,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
