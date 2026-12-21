import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Patch,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ProfileService } from './profile.service.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @UseGuards(SessionAuthGuard)
  @Patch('/update-avatar')
  @UseInterceptors(FileInterceptor('avatar'))
  async updateAvatar(
    @Req() request: Request,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Файл аватара обязателен');
    }
    return await this.profileService.updateUserAvatar(
      request.session.userId!,
      file,
    );
  }
  @UseGuards(SessionAuthGuard)
  @Delete('/delete-avatar')
  async deleteAvatar(@Req() request: Request) {
    return this.profileService.deleteUserAvatar(request.session.userId!);
  }

  @UseGuards(SessionAuthGuard)
  @Patch('/update-username')
  async updateUsername(
    @Req() request: Request,
    @Body() data: { username: string },
  ) {
    return await this.profileService.updateUserName(
      request.session.userId!,
      data.username,
    );
  }

  @UseGuards(SessionAuthGuard)
  @Patch('/update-about')
  async updateUserAbout(
    @Req() request: Request,
    @Body() data: { aboutText: string },
  ) {
    return await this.profileService.updateUserAbout(
      request.session.userId!,
      data.aboutText,
    );
  }
}
