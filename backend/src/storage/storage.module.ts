import { Module } from '@nestjs/common';
import { StorageService } from './storage.service.js';

@Module({
  imports: [],
  controllers: [],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
