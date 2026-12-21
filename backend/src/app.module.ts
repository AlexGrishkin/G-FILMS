import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { FilmsModule } from './films/films.module.js';
import { ConfigModule } from '@nestjs/config';
import { StorageModule } from './storage/storage.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ProfileModule } from './profile/profile.module.js';
import { GenresModule } from './genres/genres.module.js';

// Модуль — это список, по которому Nest собирает часть приложения.
// Класс AppController и класс AppService лежат в своих файлах,
// но в работу они попадают только после того, как модуль их назвал.
// controllers — контроллеры, которые принимают запросы.
// providers — сервисы, которые Nest умеет создать и передать в конструктор.
@Module({
  // ConfigModule — готовый класс из пакета @nestjs/config. Ты его импортируешь в app.module.ts так же, как свой
  // FilmsModule, и указываешь в imports. Разница только в том, что FilmsModule написал ты в проекте, а ConfigModule пришёл из node_modules.

  // forRoot() — настройка этого готового модуля при подключении: «прочитай .env для всего приложения».
  // После этого в других местах можно будет доставать DATABASE_HOST и остальные ключи.
  // Чтобы ConfigService был виден в FilmsModule, а не только в AppModule, в forRoot обычно добавляют { isGlobal: true }
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    FilmsModule,
    StorageModule,
    AuthModule,
    ProfileModule,
    GenresModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
