import { Body, Controller, Post, Req } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import type { UserRegistry } from './auth.service.js';
import type { Request } from 'express';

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
    @Body() data: { login: string; password: string },
    @Req() request: Request,
  ) {
    const res = await this.authService.login(data.login, data.password);
    request.session.userId = res.id;
    return res;
  }
}
