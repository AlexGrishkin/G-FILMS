import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';

export interface User {
  id: number;
  username: string;
  email: string;
  passwordHash: string;
}

export interface UserRegistry extends Omit<User, 'id' | 'passwordHash'> {
  password: string;
}

@Injectable()
export class AuthService {
  private readonly pool: Pool;
  constructor(private readonly config: ConfigService) {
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
      await this.pool.query(
        'SELECT username, email FROM users WHERE email = $1 OR username = $2',
        [data.email, data.username],
      )
    ).rows?.length;
    if (!isUniqueUser) {
      // СonflictException — готовая ошибка Nest со статусом 409 Conflict.
      //   Смысл 409: «данные конфликтуют с тем, что уже есть» (у нас — такой email или username уже занят).
      throw new ConflictException(
        'Пользователь с таким email или username уже существует',
      );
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
  async getUser(login: string): Promise<User> {
    const findUser = await this.pool.query(
      'SELECT id, username ,email, password_hash AS "passwordHash" FROM users WHERE email = $1 OR username = $1',
      [login],
    );
    if (!findUser.rows.length)
      // лучше указывать нейтральный ответ, что бы не было понятно существует юзер или нет
      throw new UnauthorizedException('Неверный логин или пароль');
    return findUser.rows[0];
  }
  async getUserById(id: number): Promise<Omit<User, 'passwordHash'>> {
    const findUser = await this.pool.query(
      'SELECT id, username ,email FROM users WHERE id = $1',
      [id],
    );
    if (!findUser.rows.length)
      throw new UnauthorizedException('Не авторизован');
    return findUser.rows[0];
  }
  async login(login: string, password: string) {
    const { id, username, email, passwordHash } = await this.getUser(login);
    // сравнивает пароль и хеш при декодинге
    const isCorrectPassword = await bcrypt.compare(password, passwordHash);
    if (!isCorrectPassword) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }
    return {
      id,
      username,
      email,
    };
  }
}
