import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';

export interface Genre {
  id: number;
  genreName: string;
  imageUrl: string | null;
}

@Injectable()
export class GenresService {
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

  async getGenres(): Promise<Genre[]> {
    const res = await this.pool.query(
      'SELECT id, genre_name AS "genreName", image_url AS "imageUrl" FROM genres',
    );
    return res.rows;
  }
}
