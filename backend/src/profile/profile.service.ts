import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { ConfigService } from '@nestjs/config';
import { StorageService } from '../storage/storage.service.js';

export interface Profile {
  id: number;
  username: string;
  email: string;
  avatarUrl: string | null;
  aboutMe: string | null;
}

export interface Genre {
  id: number;
  genreName: string;
  imageUrl: string | null;
}

export interface UserGenre {
  id: number;
  userId: number;
  genreId: number;
}

export interface ProfileGenre {
  id: number;
  genreName: string;
}

export interface FullProfile extends Profile {
  genres: ProfileGenre[];
}

@Injectable()
export class ProfileService {
  private readonly pool: Pool;
  constructor(
    private readonly config: ConfigService,
    private readonly storage: StorageService,
  ) {
    this.pool = new Pool({
      host: this.config.get('DATABASE_HOST'),
      port: Number(this.config.get('DATABASE_PORT')),
      user: this.config.get('DATABASE_USER'),
      password: this.config.get('DATABASE_PASSWORD'),
      database: this.config.get('DATABASE_NAME'),
    });
  }

  // Pick сам по себе формирует тип объекта
  // Promise<Pick<Profile, 'aboutMe'>>
  // TypeScript раскрывает Pick в:
  // Promise<{ aboutMe: string | null }>
  async updateUserAvatar(
    userId: number,
    file: Express.Multer.File,
  ): Promise<Pick<Profile, 'avatarUrl'>> {
    const findUser = await this.pool.query(
      'SELECT avatar_url AS "avatarUrl" FROM users WHERE id = $1 ',
      [userId],
    );

    if (!findUser.rows.length)
      throw new NotFoundException('Указанный пользователь не найден');

    const currentAvatarUrl = findUser.rows[0].avatarUrl;
    let avatarUrl;

    avatarUrl = await this.storage.uploadUserAvatar(
      file.buffer,
      file.mimetype,
      file.originalname,
      String(userId),
    );

    const updatedAvatar = await this.pool.query(
      'UPDATE users SET avatar_url = $1 WHERE id = $2 RETURNING avatar_url AS "avatarUrl"',
      [avatarUrl, userId],
    );

    if (currentAvatarUrl) {
      await this.storage.deleteUserAvatar(currentAvatarUrl);
    }

    return updatedAvatar.rows[0];
  }

  async deleteUserAvatar(userId: number): Promise<Pick<Profile, 'avatarUrl'>> {
    const findUser = await this.pool.query(
      'SELECT avatar_url AS "avatarUrl" FROM users WHERE id = $1 ',
      [userId],
    );

    if (!findUser.rows.length)
      throw new NotFoundException('Указанный пользователь не найден');

    const currentAvatarUrl = findUser.rows[0].avatarUrl;

    if (currentAvatarUrl) {
      await this.storage.deleteUserAvatar(currentAvatarUrl);
    }

    const updatedAvatar = await this.pool.query(
      'UPDATE users SET avatar_url = $1 WHERE id = $2 RETURNING avatar_url AS "avatarUrl"',
      [null, userId],
    );

    return updatedAvatar.rows[0];
  }
  async updateUserName(
    userId: number,
    newUsername: string,
  ): Promise<Pick<Profile, 'username'>> {
    const normalizeNewUserName = newUsername?.trim();
    if (!normalizeNewUserName) {
      throw new BadRequestException('Имя пользователя обязательно');
    }

    const findUser = await this.pool.query(
      'SELECT id FROM users WHERE id = $1 ',
      [userId],
    );

    if (!findUser.rows.length)
      throw new NotFoundException('Указанный пользователь не найден');

    const updatedUserName = await this.pool.query(
      'UPDATE users SET username = $1 WHERE id = $2 RETURNING username',
      [normalizeNewUserName, userId],
    );

    return updatedUserName.rows[0];
  }

  async updateUserAbout(
    userId: number,
    aboutText: string,
  ): Promise<Pick<Profile, 'aboutMe'>> {
    if (aboutText === undefined)
      throw new BadRequestException('Описание обязательно');

    const findUser = await this.pool.query(
      'SELECT id FROM users WHERE id = $1 ',
      [userId],
    );

    if (!findUser.rows.length)
      throw new NotFoundException('Указанный пользователь не найден');

    const normalizeAbout = aboutText?.trim();
    const textRecording = normalizeAbout?.length ? normalizeAbout : null;

    const updatedAbout = await this.pool.query(
      'UPDATE users SET about_me = $1 WHERE id = $2 RETURNING about_me AS "aboutMe"',
      [textRecording, userId],
    );
    return updatedAbout.rows[0];
  }

  async updateUserGenres(
    userId: number,
    genresIds: number[],
  ): Promise<UserGenre[]> {
    // Пустой список добавлять нечего: метод только добавляет новые жанры.
    if (!genresIds?.length)
      throw new BadRequestException('Список жанров обязателен');

    // Проверки до connect: пока транзакция не нужна, соединение из пула не занимаем.
    const findUser = await this.pool.query<{ id: number }>(
      'SELECT id FROM users WHERE id = $1 ',
      [userId],
    );

    if (!findUser.rows.length)
      throw new NotFoundException('Указанный пользователь не найден');

    // ANY($2) проверяет сразу весь массив genreIds.
    // Если хотя бы один жанр у пользователя уже есть — весь запрос отклоняем, ничего не вставляем.
    const alreadyAdded = await this.pool.query<{ genre_id: number }>(
      'SELECT genre_id FROM users_genres WHERE user_id = $1 AND genre_id = ANY($2)',
      [userId, genresIds],
    );

    if (alreadyAdded.rows.length)
      throw new BadRequestException('Жанр уже добавлен');

    // Берём одно соединение из пула: BEGIN, INSERT и COMMIT должны идти по нему, не через pool.query.
    const client = await this.pool.connect();
    const recordGenres: UserGenre[] = [];

    try {
      // Открываем транзакцию: дальше либо запишутся все жанры, либо ни один.
      await client.query('BEGIN');

      // По очереди, не через Promise.all: одно соединение выполняет запросы друг за другом.
      for (const genreId of genresIds) {
        const record = await client.query(
          'INSERT INTO users_genres (user_id, genre_id) values ($1, $2) RETURNING id, user_id AS "userId", genre_id AS "genreId"',
          [userId, genreId],
        );

        recordGenres.push(record.rows[0]);
      }

      // Все вставки прошли — сохраняем изменения.
      await client.query('COMMIT');
    } catch (error) {
      // Любая ошибка внутри транзакции: откатываем уже сделанные INSERT.
      await client.query('ROLLBACK');
      throw error;
    } finally {
      // Возвращаем соединение в пул и после успеха, и после ошибки. Без release пул со временем закончится.
      client.release();
    }

    return recordGenres;
  }

  async deleteUserGenre(
    userId: number,
    genreId: number,
  ): Promise<Record<'message', string>> {
    if (!genreId) throw new BadRequestException('Указание жанра обязательно');

    const findUser = await this.pool.query<{ id: number }>(
      'SELECT id FROM users WHERE id = $1 ',
      [userId],
    );

    if (!findUser.rows.length)
      throw new NotFoundException('Указанный пользователь не найден');

    const res = await this.pool.query(
      'DELETE FROM users_genres WHERE user_id = $1 AND genre_id = $2',
      [userId, genreId],
    );

    if (!res.rowCount) {
      throw new NotFoundException('Указанный жанр не найден');
    }

    return { message: 'Жанр успешно удален' };
  }

  async getFullUserData(userId: number): Promise<FullProfile> {
    const findUser = await this.pool.query<Profile>(
      'SELECT id, username, email, avatar_url AS "avatarUrl", about_me AS "aboutMe"  FROM users WHERE id = $1 ',
      [userId],
    );

    if (!findUser.rows.length)
      throw new NotFoundException('Указанный пользователь не найден');

    const genres = await this.pool.query<ProfileGenre>(
      'SELECT genres.id, genres.genre_name AS "genreName" FROM users_genres INNER JOIN genres ON users_genres.genre_id = genres.id WHERE users_genres.user_id = $1',
      [userId],
    );

    return {
      ...findUser.rows[0],
      genres: genres.rows,
    };
  }
}
