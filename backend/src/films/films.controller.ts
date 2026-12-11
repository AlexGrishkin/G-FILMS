import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Req,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilmDetail, FilmsService } from './films.service.js';
import type { FilmItem } from './films.service.js';
import type { Express } from 'express';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import type { UploadData } from './films.service.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import type { Request } from 'express';

@Controller('/films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Get()
  @UseGuards(SessionAuthGuard)
  async getFilms(@Req() request: Request): Promise<FilmItem[]> {
    return await this.filmsService.getFilms(request.session.userId!);
  }

  // динамический параметр маршрута
  @Get(':id')
  @UseGuards(SessionAuthGuard)
  async getFilm(
    @Param('id') id: string,
    @Req() request: Request,
  ): Promise<FilmDetail> {
    return await this.filmsService.getDetailFilm(id, request.session.userId!);
  }

  // Для картинки обычный JSON не подходит. Файл отправляют в формате multipart/form-data:
  // в одном запросе и текстовые поля фильма (name, description), и бинарный файл.
  //   Nest для Express разбирает это через Multer. В контроллере два инструмента:
  // @UseInterceptors(FileInterceptor('poster')) — «в форме поле файла называется poster, вытащи его»
  //   @UploadedFile() file — сам файл в аргументе метода
  @Post()
  @UseGuards(SessionAuthGuard)
  @UseInterceptors(FileInterceptor('poster'))
  async createFilm(
    // Декоратор Body Декоратор — ты прикрепляешь инструкцию к классу, методу или параметру, а дальнейшую работу выполняет соответствующий механизм языка или фреймворка.
    // здесь достаем нужные поля из body multipart/form-data
    @Body()
    body: UploadData,
    @Req() request: Request,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    //! значит: «я уверен, что тут число» (потому что сработал guard).
    return this.filmsService.createFilm(body, request.session.userId!, file);
  }
  @Delete(':id')
  @UseGuards(SessionAuthGuard)
  @HttpCode(204)
  async deleteFilm(@Param('id') id: string, @Req() request: Request) {
    await this.filmsService.deleteFilm(id, request.session.userId!);
  }
  @Patch(':id')
  @UseGuards(SessionAuthGuard)
  // poster это поле в форме из которого будем читать картинку
  @UseInterceptors(FileInterceptor('poster'))
  async updateFilm(
    @Param('id') id: string,
    @Body() body: UploadData,
    @Req() request: Request,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return await this.filmsService.updateFilm(
      id,
      body,
      request.session.userId!,
      file,
    );
  }
  // Кадры — вложенная коллекция фильма, не сам фильм.
  // Поэтому не POST /films/:id (это адрес фильма: PATCH/DELETE),
  // а POST /films/:id/images — «добавить картинки к фильму :id».
  // 'images' в FilesInterceptor — имя поля в FormData, должно совпадать с фронтом.
  @Post(':id/images')
  @UseGuards(SessionAuthGuard)
  // images это поле в форме из которого будем читать картинки
  @UseInterceptors(FilesInterceptor('images'))
  async uploadFrames(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() request: Request,
  ) {
    return await this.filmsService.uploadFilmFrames(
      id,
      files,
      request.session.userId!,
    );
  }
  @Delete(':id/images/:frameId')
  @UseGuards(SessionAuthGuard)
  @HttpCode(204)
  async deleteFilmFrame(
    @Param('id') id: string,
    @Param('frameId') frameId: string,
    @Req() request: Request,
  ) {
    await this.filmsService.deleteFilmFrame(
      id,
      frameId,
      request.session.userId!,
    );
  }
}
