import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { TodosModule } from './todos/todos.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb+srv://myAtlasDBUser:rj13sl1608@cluster0.whgoitb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0'),
    DatabaseModule,
    UsersModule,
    TodosModule,
    AuthModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}