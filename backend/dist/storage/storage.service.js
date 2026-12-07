var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DeleteObjectCommand, PutObjectCommand, S3Client, } from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
let StorageService = class StorageService {
    config;
    s3;
    constructor(config) {
        this.config = config;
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
    async uploadImage(body, contentType, imageKey) {
        const command = new PutObjectCommand({
            Bucket: this.config.getOrThrow('S3_BUCKET'),
            Key: imageKey,
            ContentType: contentType,
            Body: body,
        });
        try {
            await this.s3.send(command);
            const endpoint = this.config.getOrThrow('S3_ENDPOINT');
            const port = this.config.getOrThrow('S3_PORT');
            const bucket = this.config.getOrThrow('S3_BUCKET');
            return `http://${endpoint}:${port}/${bucket}/${imageKey}`;
        }
        catch (err) {
            console.error(err);
            throw new InternalServerErrorException('Не удалось загрузить файл');
        }
    }
    async uploadPoster(body, contentType, originalName) {
        const extension = extname(originalName);
        const imageKey = `${randomUUID()}${extension}`;
        return await this.uploadImage(body, contentType, imageKey);
    }
    async uploadFrameImage(body, contentType, originalName, filmId) {
        const extension = extname(originalName);
        const imageKey = `frames/${filmId}/${randomUUID()}${extension}`;
        return await this.uploadImage(body, contentType, imageKey);
    }
    getObjectKeyFromUrl(fileUrl) {
        const endpoint = this.config.getOrThrow('S3_ENDPOINT');
        const port = this.config.getOrThrow('S3_PORT');
        const bucket = this.config.getOrThrow('S3_BUCKET');
        const prefix = `http://${endpoint}:${port}/${bucket}/`;
        if (!fileUrl.startsWith(prefix)) {
            throw new InternalServerErrorException('Некорректный URL файла');
        }
        return fileUrl.slice(prefix.length);
    }
    async deleteByKey(key) {
        const command = new DeleteObjectCommand({
            Bucket: this.config.getOrThrow('S3_BUCKET'),
            Key: key,
        });
        try {
            await this.s3.send(command);
        }
        catch (err) {
            console.error(err);
            throw new InternalServerErrorException('Не удалось удалить файл');
        }
    }
    async deletePoster(posterUrl) {
        await this.deleteByKey(this.getObjectKeyFromUrl(posterUrl));
    }
    async deleteFrame(imageUrl) {
        await this.deleteByKey(this.getObjectKeyFromUrl(imageUrl));
    }
};
StorageService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], StorageService);
export { StorageService };
//# sourceMappingURL=storage.service.js.map