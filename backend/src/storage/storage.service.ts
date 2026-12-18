import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';

@Injectable()
export class StorageService {
  private readonly s3: S3Client;
  constructor(private readonly config: ConfigService) {
    // get говорит: «дай значение ключа, а если его нет — верни undefined».
    // Поэтому TypeScript пишет тип string | undefined.
    // getOrThrow говорит: «дай значение ключа, а если его нет — сразу выброси ошибку при старте».
    // Раз метод обещает «либо строка, либо падение», тип возврата — обычный string, без undefined. Отсюда и пропадает TS2345: в credentials уже нельзя случайно передать пустоту.
    this.s3 = new S3Client({
      region: 'us-east-1',
      endpoint: `http://${this.config.getOrThrow('S3_ENDPOINT')}:${this.config.getOrThrow('S3_PORT')}`,
      forcePathStyle: true,
      credentials: {
        accessKeyId: this.config.getOrThrow('S3_ACCESS_KEY'),
        secretAccessKey: this.config.getOrThrow('S3_SECRET_KEY'),
      },
    });
  }

  // используем только внутри сервиса
  private async uploadImage(
    body: Buffer,
    contentType: string,
    imageKey: string,
  ): Promise<string> {
    // @aws-sdk/client-s3 — пакет AWS SDK для работы с S3.
    //  PutObjectCommand: «положи объект в bucket».
    const command = new PutObjectCommand({
      Bucket: this.config.getOrThrow('S3_BUCKET'),
      Key: imageKey,
      ContentType: contentType,
      Body: body,
    });

    try {
      // метод send как раз отправляет наш файл в бакет
      await this.s3.send(command);
      const endpoint = this.config.getOrThrow('S3_ENDPOINT');
      const port = this.config.getOrThrow('S3_PORT');
      const bucket = this.config.getOrThrow('S3_BUCKET');
      return `http://${endpoint}:${port}/${bucket}/${imageKey}`;
    } catch (err) {
      console.error(err);
      // Nest-исключение, чтобы клиент получил понятный статус:
      throw new InternalServerErrorException('Не удалось загрузить файл');
    }
  }

  async uploadPoster(
    body: Buffer,
    contentType: string,
    originalName: string,
  ): Promise<string> {
    // расширение файла
    const extension = extname(originalName);
    // рандомный ключ с раширением для загружаемого в бакет файла
    const imageKey = `${randomUUID()}${extension}`;

    return await this.uploadImage(body, contentType, imageKey);
  }
  async uploadFrameImage(
    body: Buffer,
    contentType: string,
    originalName: string,
    filmId: string,
  ): Promise<string> {
    // расширение файла
    const extension = extname(originalName);
    // рандомный ключ с раширением для загружаемого в бакет файла
    const imageKey = `frames/${filmId}/${randomUUID()}${extension}`;

    return await this.uploadImage(body, contentType, imageKey);
  }

  async uploadUserAvatar(
    body: Buffer,
    contentType: string,
    originalName: string,
    userId: string,
  ): Promise<string> {
    const extension = extname(originalName);
    const imageKey = `users/${userId}/${randomUUID()}${extension}`;
    return await this.uploadImage(body, contentType, imageKey);
  }

  private getObjectKeyFromUrl(fileUrl: string): string {
    const endpoint = this.config.getOrThrow('S3_ENDPOINT');
    const port = this.config.getOrThrow('S3_PORT');
    const bucket = this.config.getOrThrow('S3_BUCKET');
    const prefix = `http://${endpoint}:${port}/${bucket}/`;

    if (!fileUrl.startsWith(prefix)) {
      throw new InternalServerErrorException('Некорректный URL файла');
    }
    return fileUrl.slice(prefix.length); // uuid.jpg или frames/5/uuid.jpg
  }

  private async deleteByKey(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.config.getOrThrow('S3_BUCKET'),
      Key: key,
    });
    try {
      await this.s3.send(command);
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Не удалось удалить файл');
    }
  }
  async deletePoster(posterUrl: string): Promise<void> {
    await this.deleteByKey(this.getObjectKeyFromUrl(posterUrl));
  }

  async deleteFrame(imageUrl: string): Promise<void> {
    await this.deleteByKey(this.getObjectKeyFromUrl(imageUrl));
  }

  async deleteUserAvatar(imageUrl: string): Promise<void> {
    await this.deleteByKey(this.getObjectKeyFromUrl(imageUrl));
  }
}
