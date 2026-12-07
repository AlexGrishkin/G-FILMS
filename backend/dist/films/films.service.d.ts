import { ConfigService } from '@nestjs/config';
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
export declare class FilmsService {
    private readonly config;
    private readonly storage;
    private readonly pool;
    constructor(config: ConfigService, storage: StorageService);
    getFilms(): Promise<FilmItem[]>;
    getFilm(id: string): Promise<FilmItem>;
    getFilmFrames(filmId: string): Promise<FilmFrame[]>;
    getDetailFilm(id: string): Promise<FilmDetail>;
    createFilm(body: UploadData, file?: Express.Multer.File): Promise<FilmItem>;
    deleteFilm(id: string): Promise<void>;
    deleteFilmFrame(filmId: string, frameId: string): Promise<void>;
    updateFilm(id: string, body: UploadData, file?: Express.Multer.File): Promise<FilmItem>;
    uploadFilmFrames(filmId: string, files: Express.Multer.File[]): Promise<FilmFrame[]>;
}
