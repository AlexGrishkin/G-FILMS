import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

// Коротко по словам:
//
//   CanActivate — контракт Nest для guard;
// ExecutionContext — «откуда взять request» (HTTP, WS…);
// switchToHttp().getRequest() — тот же request, что в @Req();
// проверка как в /me.
// Что делает твой guard (по строкам смысла)
// Nest перед методом вызывает охранника.
//   Охранник достаёт тот же request, что пришёл от браузера.
//   Смотрит: есть ли request.session.userId?
//   Нет → орёт 401 «не авторизован».
// Есть → говорит Nest: «можно выполнять метод».

@Injectable()
export class SessionAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    if (!request.session?.userId) {
      throw new UnauthorizedException('Пользователь не авторизован', {
        errorCode: 'UNAUTHORIZED',
      });
    }

    return true;
  }
}
