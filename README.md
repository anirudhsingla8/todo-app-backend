# React Todo App (Backend)

This is the backend portion of the React Todo application, built with NestJS.

## Project Structure

- `src/` - Source code for the NestJS application
- `src/main.ts` - Entry point
- `src/app.module.ts` - Root module
- `src/auth/` - Authentication module
- `src/database/` - Database service
- `src/todos/` - Todos module
- `src/users/` - Users module

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

4. Start the production server:
   ```bash
   npm start
   ```

## Development

The backend runs on port 3001 and serves API endpoints under the `/api` prefix.

To use this backend with the frontend:
1. Run `npm run dev` in this directory
2. Start the frontend server (see frontend README)
3. The frontend will automatically proxy API requests to this backend

## API Endpoints

The backend provides the following API endpoints:
- `POST /api/auth/login` - User login
- `POST /api/users/signup` - User registration
- `GET /api/todos?username={username}` - Get all todos for a user
- `POST /api/todos` - Create a new todo
- `PUT /api/todos` - Update todo completion status
- `PUT /api/todos/:id` - Update todo fields
- `DELETE /api/todos` - Delete a todo

## Technologies Used

- NestJS
- MongoDB (with Mongoose)
- TypeScript
- Bcrypt (for password hashing)