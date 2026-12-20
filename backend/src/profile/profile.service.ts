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
  // Promise<{ aboutMe: string }>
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
    return { aboutMe: '123' };
  }
}
