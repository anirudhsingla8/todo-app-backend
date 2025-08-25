import { DatabaseService } from '../database/database.service';
import { UsersService } from '../users/users.service';
import { Todo } from './todo.interface';
export declare class TodosService {
    private readonly databaseService;
    private readonly usersService;
    constructor(databaseService: DatabaseService, usersService: UsersService);
    create(userId: string, text: string, options?: {
        dueDate?: Date;
        tags?: string[];
        priority?: 'low' | 'medium' | 'high';
        notes?: string;
        reminder?: Date;
    }): Promise<Todo>;
    findAllByUserId(userId: string): Promise<Todo[]>;
    updateCompletion(id: string, completed: boolean): Promise<boolean>;
    update(id: string, updates: Partial<Todo>): Promise<boolean>;
    delete(id: string): Promise<boolean>;
}
