import { Injectable } from '@nestjs/common';

// Сервис — это класс, в котором лежит сама работа. Контроллер только встречает запрос и вызывает сервис.
// Текст, Hello World берется контроллером именно отсюда
// Пометка @Injectable() над классом нужна Nest, чтобы создать этот объект и передать его в конструктор контроллера.
@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
