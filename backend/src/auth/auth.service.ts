import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { StorageService } from '../storage/storage.service.js';

export interface User {
  id: number;
  username: string;
  email: string;
  passwordHash: string;
  avatarUrl?: string;
}

export interface UserRegistry extends Omit<
  User,
  'id' | 'passwordHash' | 'avatarUrl'
> {
  password: string;
}

@Injectable()
export class AuthService {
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

  async register(data: UserRegistry) {
    const isUniqueUser = !(
      await this.pool.query('SELECT email FROM users WHERE email = $1 ', [
        data.email,
      ])
    ).rows?.length;
    if (!isUniqueUser) {
      // СonflictException — готовая ошибка Nest со статусом 409 Conflict.
      //   Смысл 409: «данные конфликтуют с тем, что уже есть» (у нас — такой email уже занят).
      throw new ConflictException('Пользователь с таким email уже существует');
    }
    // хеширует пароль
    // Второй аргумент — cost factor (часто называют salt rounds): насколько «тяжело» считать хеш.
    //
    //   Чем больше число — тем дольше хеширование и тем сложнее перебор паролей злоумышленнику.
    //   Чем меньше — тем быстрее, но слабее защита.
    const hashPassword = await bcrypt.hash(data.password, 10);
    const registerUser = await this.pool.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email',
      [data.username, data.email, hashPassword],
    );
    return registerUser.rows[0];
  }

  async getUser(email: string): Promise<User> {
    const findUser = await this.pool.query(
      'SELECT id, username ,email, password_hash AS "passwordHash", avatar_url AS "avatarUrl" FROM users WHERE email = $1',
      [email],
    );
    if (!findUser.rows.length)
      // лучше указывать нейтральный ответ, что бы не было понятно существует юзер или нет
      throw new UnauthorizedException('Неверная почта или пароль');
    return findUser.rows[0];
  }

  async getUserById(id: number): Promise<Omit<User, 'passwordHash'>> {
    const findUser = await this.pool.query(
      'SELECT id, username ,email, avatar_url AS "avatarUrl" FROM users WHERE id = $1',
      [id],
    );
    if (!findUser.rows.length)
      throw new UnauthorizedException('Не авторизован');
    return findUser.rows[0];
  }

  async checkPassword(
    password: string,
    passwordHash: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
  }

  async login(currentEmail: string, password: string) {
    const { id, username, email, passwordHash, avatarUrl } =
      await this.getUser(currentEmail);
    // сравнивает пароль и хеш при декодинге
    const isCorrectPassword = await this.checkPassword(password, passwordHash);
    if (!isCorrectPassword) {
      throw new UnauthorizedException('Неверная почта или пароль');
    }
    return {
      id,
      username,
      email,
      avatarUrl,
    };
  }

  async updatePassword(
    userId: number,
    oldPassword: string,
    newPassword: string,
  ) {
    const findUser = await this.pool.query(
      'SELECT password_hash AS "passwordHash" FROM users WHERE id = $1',
      [userId],
    );
    if (!findUser.rows.length)
      throw new NotFoundException('Указанный пользователь не найден');
    const passwordHash = findUser.rows[0].passwordHash;
    const isCorrectPassword = await this.checkPassword(
      oldPassword,
      passwordHash,
    );
    if (!isCorrectPassword) {
      throw new UnauthorizedException('Текущий пароль указан не верно');
    }
    const hashNewPassword = await bcrypt.hash(newPassword, 10);

    const updatePassword = await this.pool.query(
      'UPDATE users SET password_hash = $1 WHERE id = $2',
      [hashNewPassword, userId],
    );
    if (updatePassword.rowCount === 0) {
      throw new NotFoundException('Указанный пользователь не найден');
    }
    return { message: 'Пароль успешно обновлён' };
  }

  async updateUserAvatar(
    userId: number,
    file: Express.Multer.File,
  ): Promise<Record<'avatarUrl', string>> {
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

  async deleteUserAvatar(userId: number): Promise<Record<'avatarUrl', null>> {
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
  ): Promise<Record<'username', string>> {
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
}
