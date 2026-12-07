import { Module } from '@nestjs/common';
import { FilmsController } from './films.controller.js';
import { FilmsService } from './films.service.js';
import { StorageModule } from '../storage/storage.module.js';

// Декоратор — это специальная конструкция, которая позволяет добавить классу, методу или свойству дополнительное поведение или информацию, не переписывая его основной код.
// В NestJS декораторы используются буквально повсюду: @Module(), @Controller(), @Get(), @Injectable().
@Module({
  imports: [StorageModule],
  controllers: [FilmsController],
  providers: [FilmsService],
})
export class FilmsModule {}
