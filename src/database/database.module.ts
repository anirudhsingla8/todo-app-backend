import { Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    // MongooseModule will be configured in the service
  ],
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}