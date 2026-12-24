import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import type { UserRegistry } from './auth.service.js';
import type { Request } from 'express';
import { SessionAuthGuard } from './session-auth.guard.js';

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

  @Get('/me')
  async authMe(@Req() request: Request) {
    if (!request.session.userId) {
      return null;
    }
    return await this.authService.getUserById(request.session.userId!);
  }

  @UseGuards(SessionAuthGuard)
  @Post('/password')
  @HttpCode(200)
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
}
