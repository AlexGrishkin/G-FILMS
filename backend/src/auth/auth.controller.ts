import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import type { UserRegistry } from './auth.service.js';
import type { Request } from 'express';
import { SessionAuthGuard } from './session-auth.guard.js';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/register')
  async registerUser(
    @Body()
    data: UserRegistry,
  ) {
    return await this.authService.register(data);
  }

  @Post('/login')
  async loginUser(
    @Body() data: { email: string; password: string },
    @Req() request: Request,
  ) {
    const res = await this.authService.login(data.email, data.password);
    request.session.userId = res.id;
    return res;
  }

  @Post('/logout')
  @HttpCode(204)
  async logout(@Req() request: Request) {
    return new Promise<void>((resolve, reject) => {
      request.session.destroy((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  @UseGuards(SessionAuthGuard)
  @Get('/me')
  async authMe(@Req() request: Request) {
    return await this.authService.getUserById(request.session.userId!);
  }

  @UseGuards(SessionAuthGuard)
  @Post('/password')
  async updatePassword(
    @Req() request: Request,
    @Body() data: { oldPassword: string; newPassword: string },
  ) {
    return await this.authService.updatePassword(
      request.session.userId!,
      data.oldPassword,
      data.newPassword,
    );
  }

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
    return await this.authService.updateUserAvatar(
      request.session.userId!,
      file,
    );
  }
  @UseGuards(SessionAuthGuard)
  @Delete('/delete-avatar')
  async deleteAvatar(@Req() request: Request) {
    return this.authService.deleteUserAvatar(request.session.userId!);
  }

  @UseGuards(SessionAuthGuard)
  @Patch('/update-username')
  async updateUsername(
    @Req() request: Request,
    @Body() data: { username: string },
  ) {
    return await this.authService.updateUserName(
      request.session.userId!,
      data.username,
    );
  }
}
