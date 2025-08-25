import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { UsersService } from '../users/users.service';
import { Todo } from './todo.interface';

@Injectable()
export class TodosService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly usersService: UsersService,
  ) {}

  async create(userId: string, text: string, options?: {
    dueDate?: Date;
    tags?: string[];
    priority?: 'low' | 'medium' | 'high';
    notes?: string;
    reminder?: Date;
  }): Promise<Todo> {
    // Verify user exists
    const user = await this.usersService.findOneById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    return await this.databaseService.createTodo(userId, text, options);
  }

   async findAllByUserId(userId: string): Promise<Todo[]> {
     // Verify user exists
     const user = await this.usersService.findOneById(userId);
     if (!user) {
       throw new Error('User not found');
     }
 
     return await this.databaseService.findTodosByUserId(userId);
   }

  async updateCompletion(id: string, completed: boolean): Promise<boolean> {
    return await this.databaseService.updateTodoCompletion(id, completed);
  }

  async update(id: string, updates: Partial<Todo>): Promise<boolean> {
    return await this.databaseService.updateTodo(id, updates);
  }

  async delete(id: string): Promise<boolean> {
    return await this.databaseService.deleteTodo(id);
  }
}