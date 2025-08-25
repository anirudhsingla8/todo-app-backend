import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { User } from '../users/user.interface';
import { Todo } from '../todos/todo.interface';
export declare class DatabaseService implements OnModuleInit, OnModuleDestroy {
    private UserModel;
    private TodoModel;
    private readonly MONGODB_URI;
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
    createUser(username: string, password: string): Promise<User>;
    findUserByUsername(username: string): Promise<User | undefined>;
    findUserById(id: string): Promise<User | undefined>;
    comparePassword(plainPassword: string, hashedPassword: string): Promise<boolean>;
    createTodo(userId: string, text: string, options?: {
        dueDate?: Date;
        tags?: string[];
        priority?: 'low' | 'medium' | 'high';
        notes?: string;
        reminder?: Date;
    }): Promise<Todo>;
    findTodosByUserId(userId: string): Promise<Todo[]>;
    updateTodoCompletion(id: string, completed: boolean): Promise<boolean>;
    updateTodo(id: string, updates: Partial<Todo>): Promise<boolean>;
    deleteTodo(id: string): Promise<boolean>;
}
