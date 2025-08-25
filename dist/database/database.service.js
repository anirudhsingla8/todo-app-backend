"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseService = void 0;
const common_1 = require("@nestjs/common");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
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
UserSchema.index({ username: 1 });
TodoSchema.index({ userId: 1, createdAt: -1 });
let DatabaseService = class DatabaseService {
    constructor() {
        this.MONGODB_URI = 'mongodb+srv://myAtlasDBUser:rj13sl1608@cluster0.whgoitb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
    }
    async onModuleInit() {
        try {
            await mongoose.connect(this.MONGODB_URI);
            this.UserModel = mongoose.model('User', UserSchema);
            this.TodoModel = mongoose.model('Todo', TodoSchema);
            console.log('Connected to MongoDB successfully');
        }
        catch (error) {
            console.error('Failed to connect to MongoDB:', error);
            throw error;
        }
    }
    async onModuleDestroy() {
        if (mongoose.connection) {
            await mongoose.connection.close();
            console.log('MongoDB connection closed');
        }
    }
    async createUser(username, password) {
        try {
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
                id: savedUser._id.toString(),
                username: savedUser.username,
                password: savedUser.password,
                createdAt: savedUser.createdAt,
                updatedAt: savedUser.updatedAt,
                isVerified: savedUser.isVerified,
                failedLoginAttempts: savedUser.failedLoginAttempts
            };
        }
        catch (error) {
            throw error;
        }
    }
    async findUserByUsername(username) {
        try {
            const user = await this.UserModel.findOne({ username }).exec();
            if (!user) {
                return undefined;
            }
            return {
                id: user._id.toString(),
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
        }
        catch (error) {
            throw error;
        }
    }
    async findUserById(id) {
        try {
            const user = await this.UserModel.findById(id).exec();
            if (!user) {
                return undefined;
            }
            return {
                id: user._id.toString(),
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
        }
        catch (error) {
            throw error;
        }
    }
    async comparePassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }
    async createTodo(userId, text, options) {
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
                id: savedTodo._id.toString(),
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
        }
        catch (error) {
            throw error;
        }
    }
    async findTodosByUserId(userId) {
        try {
            const todos = await this.TodoModel.find({ userId })
                .sort({ createdAt: -1 })
                .exec();
            return todos.map(todo => ({
                id: todo._id.toString(),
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
        }
        catch (error) {
            throw error;
        }
    }
    async updateTodoCompletion(id, completed) {
        try {
            const updateData = {
                completed,
                updatedAt: new Date()
            };
            if (completed) {
                updateData.completedAt = new Date();
            }
            else {
                updateData.completedAt = null;
            }
            const result = await this.TodoModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
            return !!result;
        }
        catch (error) {
            throw error;
        }
    }
    async updateTodo(id, updates) {
        try {
            const updateData = { ...updates, updatedAt: new Date() };
            if (updates.completed !== undefined) {
                if (updates.completed) {
                    updateData.completedAt = new Date();
                }
                else {
                    updateData.completedAt = null;
                }
            }
            const result = await this.TodoModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
            return !!result;
        }
        catch (error) {
            throw error;
        }
    }
    async deleteTodo(id) {
        try {
            const result = await this.TodoModel.findByIdAndDelete(id).exec();
            return !!result;
        }
        catch (error) {
            throw error;
        }
    }
};
exports.DatabaseService = DatabaseService;
exports.DatabaseService = DatabaseService = __decorate([
    (0, common_1.Injectable)()
], DatabaseService);
//# sourceMappingURL=database.service.js.map