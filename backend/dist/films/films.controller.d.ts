import { FilmDetail, FilmsService } from './films.service.js';
import type { FilmItem } from './films.service.js';
import type { UploadData } from './films.service.js';
export declare class FilmsController {
    private readonly filmsService;
    constructor(filmsService: FilmsService);
    getFilms(): Promise<FilmItem[]>;
    getFilm(id: string): Promise<FilmDetail>;
    createFilm(body: UploadData, file?: Express.Multer.File): Promise<FilmItem>;
    deleteFilm(id: string): Promise<void>;
    updateFilm(id: string, body: UploadData, file?: Express.Multer.File): Promise<FilmItem>;
    uploadFrames(id: string, files: Express.Multer.File[]): Promise<import("./films.service.js").FilmFrame[]>;
    deleteFilmFrame(id: string, frameId: string): Promise<void>;
}
