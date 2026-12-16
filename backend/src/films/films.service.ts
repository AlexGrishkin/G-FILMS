import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { StorageService } from '../storage/storage.service.js';

export interface FilmFrame {
  id: number;
  filmId: number;
  imageUrl: string;
  sortOrder: number;
}

export interface FilmItem {
  id: number;
  name: string;
  description?: string;
  releaseYear?: string;
  posterUrl?: string;
}

export interface FilmDetail extends FilmItem {
  frames: FilmFrame[];
}
export type UploadData = Omit<FilmItem, 'id' | 'posterUrl'>;

@Injectable()
export class FilmsService {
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

  async getFilms(userId: number): Promise<FilmItem[]> {
    // можно алиасы указывать если не нравятся названия в БД
    const res = await this.pool.query(
      'SELECT id, name, description, release_year AS "releaseYear", poster_url AS "posterUrl" FROM films WHERE user_id = $1',
      [userId],
    );
    return res.rows;
  }
  async getFilm(id: string, userId: number): Promise<FilmItem> {
    const film = await this.pool.query(
      'SELECT id, name, description, release_year AS "releaseYear", poster_url AS "posterUrl" FROM films WHERE id = $1 AND user_id = $2',
      [Number(id), userId],
    );

    if (!film.rows.length) throw new NotFoundException('Ничего не найдено');

    return film.rows[0];
  }
  async getFilmFrames(filmId: string): Promise<FilmFrame[]> {
    //ORDER BY sort_order сортирует по позиции кадра
    const frames = await this.pool.query(
      'SELECT id, film_id AS "filmId", image_url AS "imageUrl", sort_order AS "sortOrder" FROM film_images WHERE film_id = $1 ORDER BY sort_order',
      [Number(filmId)],
    );

    return frames.rows;
  }
  async getDetailFilm(id: string, userId: number): Promise<FilmDetail> {
    const baseFilmData = await this.getFilm(id, userId);
    const filmFrames = await this.getFilmFrames(id);

    return {
      ...baseFilmData,
      frames: filmFrames,
    };
  }
  async createFilm(
    body: UploadData,
    // сделали загрузку файла необязательной
    userId: number,
    file?: Express.Multer.File,
  ): Promise<FilmItem> {
    const normalizeFilmName = body?.name?.trim();
    const hasFilmName = normalizeFilmName?.length;
    if (!hasFilmName)
      throw new BadRequestException('Название фильма обязательно');
    const imageUrl = file
      ? await this.storage.uploadPoster(
          file.buffer,
          file.mimetype,
          file.originalname,
        )
      : null;

    const film = await this.pool.query(
      'INSERT INTO films (name, description, release_year, poster_url, user_id) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, description, release_year AS "releaseYear", poster_url AS "posterUrl"',
      [
        normalizeFilmName,
        body?.description,
        body?.releaseYear,
        imageUrl,
        userId,
      ],
    );

    return film.rows[0];
  }
  async deleteFilm(id: string, userId: number): Promise<void> {
    const film = await this.getFilm(id, userId);
    const frames = await this.getFilmFrames(id);

    if (frames.length) {
      // можно было бы сделать film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE CASCADE
      // то при DELETE FROM films WHERE id = 5 база сама удалит все строки в film_images с этим film_id.
      for (const frame of frames) {
        await this.storage.deleteFrame(frame.imageUrl);
        await this.pool.query('DELETE FROM film_images WHERE id = $1', [
          frame.id,
        ]);
      }
    }

    if (film?.posterUrl && film?.posterUrl?.length) {
      await this.storage.deletePoster(film.posterUrl);
    }

    await this.pool.query('DELETE FROM films WHERE id = $1 AND user_id = $2', [
      film.id,
      userId,
    ]);
  }

  async deleteFilmFrame(
    filmId: string,
    frameId: string,
    userId: number,
  ): Promise<void> {
    await this.getFilm(filmId, userId);

    const frame = await this.pool.query(
      'SELECT id, image_url AS "imageUrl" FROM film_images WHERE id = $1 AND film_id = $2',
      [Number(frameId), Number(filmId)],
    );

    if (!frame.rows.length) throw new NotFoundException('Ничего не найдено');
    await this.storage.deleteFrame(frame.rows[0].imageUrl);
    await this.pool.query('DELETE FROM film_images WHERE id = $1', [
      frame.rows[0].id,
    ]);
  }
  async updateFilm(
    id: string,
    body: UploadData,
    userId: number,
    file?: Express.Multer.File,
  ): Promise<FilmItem> {
    const normalizeFilmName = body?.name?.trim();
    const hasFilmName = normalizeFilmName?.length;
    if (!hasFilmName)
      throw new BadRequestException('Название фильма обязательно');
    const currentFilmData = await this.getFilm(id, userId);

    let filmPosterUrl = currentFilmData.posterUrl;

    if (file) {
      filmPosterUrl = await this.storage.uploadPoster(
        file.buffer,
        file.mimetype,
        file.originalname,
      );
      if (currentFilmData?.posterUrl && currentFilmData?.posterUrl?.length) {
        await this.storage.deletePoster(currentFilmData.posterUrl);
      }
    }

    const updatedFilm = await this.pool.query(
      'UPDATE films SET name = $1, description = $2, release_year = $3, poster_url = $4 WHERE id = $5 AND user_id = $6 RETURNING id, name, description, release_year AS "releaseYear", poster_url AS "posterUrl"',
      [
        normalizeFilmName,
        body.description,
        body.releaseYear,
        filmPosterUrl,
        id,
        userId,
      ],
    );

    return updatedFilm.rows[0];
  }
  async uploadFilmFrames(
    filmId: string,
    files: Express.Multer.File[],
    userId: number,
  ): Promise<FilmFrame[]> {
    const uploadFile = async (file: Express.Multer.File) => {
      return file
        ? await this.storage.uploadFrameImage(
            file.buffer,
            file.mimetype,
            file.originalname,
            filmId,
          )
        : null;
    };

    await this.getFilm(filmId, userId);

    const framesResults = await Promise.allSettled(
      files.map((file) => {
        return uploadFile(file);
      }),
    );

    const fulfilledFrames = framesResults?.filter(
      (res) => res.status === 'fulfilled',
    );

    const maxRes = await this.pool.query(
      `SELECT COALESCE(MAX(sort_order), -1) AS "maxSort" FROM film_images WHERE film_id = $1`,
      [filmId],
    );
    const start = Number(maxRes.rows[0].maxSort) + 1;

    return await Promise.all(
      fulfilledFrames.map(async (img, index) => {
        const res = await this.pool.query(
          `INSERT INTO film_images (film_id, image_url, sort_order) VALUES ($1, $2, $3)
       RETURNING id, film_id AS "filmId", image_url AS "imageUrl", sort_order AS "sortOrder"`,
          [filmId, img.value, start + index],
        );
        return res.rows[0];
      }),
    );
  }
}
