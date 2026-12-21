import { Controller, Get, UseGuards } from '@nestjs/common';
import { GenresService } from './genres.service.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';

@Controller('genres')
export class GenresController {
  constructor(private readonly genresService: GenresService) {}

  @UseGuards(SessionAuthGuard)
  @Get('/')
  async getGenres() {
    return await this.genresService.getGenres();
  }
}
