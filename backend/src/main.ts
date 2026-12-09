import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import session from 'express-session';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // разрешаем фронту получать ответы на этот адрес nvm
  app.enableCors({
    origin: 'http://localhost:3001',
    //   В CORS credentials: true значит: разрешить браузеру работать с «учётными»
    // данными на кросс-доменных запросах — cookie, HTTP Auth, клиентские TLS-сертификаты.
    credentials: true, // для cookie-сессий сразу лучше так
  });
  app.set('trust proxy', 1);

  // SESSION_SECRET в .env — секрет для подписи cookie; без него не стартуем.
  if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is not set');
  }

  // express-session — включили сессии: сервер помнит пользователя, браузеру даёт httpOnly cookie.
  app.use(
    session({
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false, // localhost по http
      },
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
