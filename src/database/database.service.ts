import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.interface';
import { Todo } from '../todos/todo.interface';

// Define Mongoose schemas
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, unique: true, sparse: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  lastLogin: { type: Date },
  isVerified: { type: Boolean, default: false },
  failedLoginAttempts: { type: Number, default: 0 },
  lockedUntil: { type: Date }
});

const TodoSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  text: { type: String, required: true },
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  dueDate: { type: Date },
  tags: { type: [String], default: [] },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  notes: { type: String },
  reminder: { type: Date }
});

// Add indexes
UserSchema.index({ username: 1 });
TodoSchema.index({ userId: 1, createdAt: -1 });

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private UserModel: mongoose.Model<any>;
  private TodoModel: mongoose.Model<any>;

  // MongoDB connection string
  private readonly MONGODB_URI = 'mongodb+srv://myAtlasDBUser:rj13sl1608@cluster0.whgoitb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

  async onModuleInit() {
    try {
      // Connect to MongoDB
      await mongoose.connect(this.MONGODB_URI);
      
      // Create models
      this.UserModel = mongoose.model('User', UserSchema);
      this.TodoModel = mongoose.model('Todo', TodoSchema);
      
      console.log('Connected to MongoDB successfully');
    } catch (error) {
      console.error('Failed to connect to MongoDB:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    // Close database connection
    if (mongoose.connection) {
      await mongoose.connection.close();
      console.log('MongoDB connection closed');
    }
  }

  // User methods
  async createUser(username: string, password: string): Promise<User> {
    try {
      // Hash the password before saving
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      
      const newUser = new this.UserModel({
        username,
        password: hashedPassword,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      const savedUser = await newUser.save();
      
      return {
        id: savedUser._id.toString(), // Convert ObjectId to string
        username: savedUser.username,
        password: savedUser.password, // This will be the hashed password
        createdAt: savedUser.createdAt,
        updatedAt: savedUser.updatedAt,
        isVerified: savedUser.isVerified,
        failedLoginAttempts: savedUser.failedLoginAttempts
      };
    } catch (error) {
      throw error;
    }
  }

  async findUserByUsername(username: string): Promise<User | undefined> {
    try {
      const user = await this.UserModel.findOne({ username }).exec();
      
      if (!user) {
        return undefined;
      }
      
      return {
        id: user._id.toString(), // Convert ObjectId to string
        username: user.username,
        password: user.password,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        lastLogin: user.lastLogin,
        isVerified: user.isVerified,
        failedLoginAttempts: user.failedLoginAttempts,
        lockedUntil: user.lockedUntil
      };
    } catch (error) {
      throw error;
    }
  }

  async findUserById(id: string): Promise<User | undefined> {
    try {
      // Convert string ID back to ObjectId for MongoDB lookup
      const user = await this.UserModel.findById(id).exec();
      
      if (!user) {
        return undefined;
      }
      
      return {
        id: user._id.toString(), // Convert ObjectId to string
        username: user.username,
        password: user.password,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        lastLogin: user.lastLogin,
        isVerified: user.isVerified,
        failedLoginAttempts: user.failedLoginAttempts,
        lockedUntil: user.lockedUntil
      };
    } catch (error) {
      throw error;
    }
  }

  async comparePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Todo methods
  async createTodo(userId: string, text: string, options?: {
    dueDate?: Date;
    tags?: string[];
    priority?: 'low' | 'medium' | 'high';
    notes?: string;
    reminder?: Date;
  }): Promise<Todo> {
    try {
      const newTodo = new this.TodoModel({
        userId,
        text,
        dueDate: options?.dueDate,
        tags: options?.tags || [],
        priority: options?.priority || 'medium',
        notes: options?.notes,
        reminder: options?.reminder
      });
      
      const savedTodo = await newTodo.save();
      
      return {
        id: savedTodo._id.toString(), // Convert ObjectId to string
        userId: savedTodo.userId,
        text: savedTodo.text,
        completed: savedTodo.completed,
        createdAt: savedTodo.createdAt,
        updatedAt: savedTodo.updatedAt,
        completedAt: savedTodo.completedAt,
        dueDate: savedTodo.dueDate,
        tags: savedTodo.tags,
        priority: savedTodo.priority,
        notes: savedTodo.notes,
        reminder: savedTodo.reminder
      };
    } catch (error) {
      throw error;
    }
  }

  async findTodosByUserId(userId: string): Promise<Todo[]> {
    try {
      const todos = await this.TodoModel.find({ userId })
        .sort({ createdAt: -1 })
        .exec();
      
      return todos.map(todo => ({
        id: todo._id.toString(), // Convert ObjectId to string
        userId: todo.userId,
        text: todo.text,
        completed: todo.completed,
        createdAt: todo.createdAt,
        updatedAt: todo.updatedAt,
        completedAt: todo.completedAt,
        dueDate: todo.dueDate,
        tags: todo.tags,
        priority: todo.priority,
        notes: todo.notes,
        reminder: todo.reminder
      }));
    } catch (error) {
      throw error;
    }
  }

  async updateTodoCompletion(id: string, completed: boolean): Promise<boolean> {
    try {
      const updateData: any = { 
        completed,
        updatedAt: new Date()
      };
      
      // If marking as completed, set completedAt timestamp
      if (completed) {
        updateData.completedAt = new Date();
      } else {
        updateData.completedAt = null;
      }
      
      const result = await this.TodoModel.findByIdAndUpdate(
        id,
        updateData,
        { new: true }
      ).exec();
      
      return !!result;
    } catch (error) {
      throw error;
    }
  }

  async updateTodo(id: string, updates: Partial<Todo>): Promise<boolean> {
    try {
      const updateData: any = { ...updates, updatedAt: new Date() };
      
      // Handle date fields
      if (updates.completed !== undefined) {
        if (updates.completed) {
          updateData.completedAt = new Date();
        } else {
          updateData.completedAt = null;
        }
      }
      
      const result = await this.TodoModel.findByIdAndUpdate(
        id,
        updateData,
        { new: true }
      ).exec();
      
      return !!result;
    } catch (error) {
      throw error;
    }
  }

  async deleteTodo(id: string): Promise<boolean> {
    try {
      const result = await this.TodoModel.findByIdAndDelete(id).exec();
      return !!result;
    } catch (error) {
      throw error;
    }
  }
}