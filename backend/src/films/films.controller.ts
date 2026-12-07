import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilmDetail, FilmsService } from './films.service.js';
import type { FilmItem } from './films.service.js';
import type { Express } from 'express';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import type { UploadData } from './films.service.js';

@Controller('/films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Get()
  async getFilms(): Promise<FilmItem[]> {
    return await this.filmsService.getFilms();
  }

  // динамический параметр маршрута
  @Get(':id')
  async getFilm(@Param('id') id: string): Promise<FilmDetail> {
    return await this.filmsService.getDetailFilm(id);
  }

  // Для картинки обычный JSON не подходит. Файл отправляют в формате multipart/form-data:
  // в одном запросе и текстовые поля фильма (name, description), и бинарный файл.
  //   Nest для Express разбирает это через Multer. В контроллере два инструмента:
  // @UseInterceptors(FileInterceptor('poster')) — «в форме поле файла называется poster, вытащи его»
  //   @UploadedFile() file — сам файл в аргументе метода
  @Post()
  @UseInterceptors(FileInterceptor('poster'))
  async createFilm(
    // Декоратор Body Декоратор — ты прикрепляешь инструкцию к классу, методу или параметру, а дальнейшую работу выполняет соответствующий механизм языка или фреймворка.
    // здесь достаем нужные поля из body multipart/form-data
    @Body()
    body: UploadData,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.filmsService.createFilm(body, file);
  }
  @Delete(':id')
  @HttpCode(204)
  async deleteFilm(@Param('id') id: string) {
    await this.filmsService.deleteFilm(id);
  }
  @Patch(':id')
  // poster это поле в форме из которого будем читать картинку
  @UseInterceptors(FileInterceptor('poster'))
  async updateFilm(
    @Param('id') id: string,
    @Body() body: UploadData,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return await this.filmsService.updateFilm(id, body, file);
  }
  // Кадры — вложенная коллекция фильма, не сам фильм.
  // Поэтому не POST /films/:id (это адрес фильма: PATCH/DELETE),
  // а POST /films/:id/images — «добавить картинки к фильму :id».
  // 'images' в FilesInterceptor — имя поля в FormData, должно совпадать с фронтом.
  @Post(':id/images')
  // images это поле в форме из которого будем читать картинки
  @UseInterceptors(FilesInterceptor('images'))
  async uploadFrames(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return await this.filmsService.uploadFilmFrames(id, files);
  }
  @Delete(':id/images/:frameId')
  @HttpCode(204)
  async deleteFilmFrame(
    @Param('id') id: string,
    @Param('frameId') frameId: string,
  ) {
    await this.filmsService.deleteFilmFrame(id, frameId);
  }
}
