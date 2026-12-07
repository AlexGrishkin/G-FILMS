import { ConfigService } from '@nestjs/config';
export declare class StorageService {
    private readonly config;
    private readonly s3;
    constructor(config: ConfigService);
    private uploadImage;
    uploadPoster(body: Buffer, contentType: string, originalName: string): Promise<string>;
    uploadFrameImage(body: Buffer, contentType: string, originalName: string, filmId: string): Promise<string>;
    private getObjectKeyFromUrl;
    private deleteByKey;
    deletePoster(posterUrl: string): Promise<void>;
    deleteFrame(imageUrl: string): Promise<void>;
}
