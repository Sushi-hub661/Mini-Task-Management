# Mini Task Management System

A full-stack Task Management System built with **React** and **Laravel**. It allows administrators to manage tasks and assign them to members, while members can view and update the status of their assigned tasks.

## Features

### Authentication
- User registration and login
- Logout functionality
- API authentication using Laravel Sanctum

### Role Management
- Two user roles: Admin and Member
- Role-based access control
- Protected frontend routes and backend API endpoints

### Task Management
- Create new tasks
- View task lists and task details
- Edit existing tasks
- Delete tasks (Admin only)
- Assign tasks to members (Admin only)
- Set task priorities and due dates

### Task Tracking
- Three task statuses:
  - Planning
  - Doing
  - Done
- Members can update the status of their assigned tasks
- Admins can manage all tasks
- Activity history for task updates

### Search and Filtering
- Search tasks by title
- Filter tasks by status
- Filter tasks by priority

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Bootstrap 5, Bootstrap Icons |
| Backend | PHP, Laravel 13 |
| Authentication | Laravel Sanctum |
| Database | MySQL 8 |
| API Communication | Axios |
| Routing | React Router |

## Project Structure

```text
Mini-Task-Management/
│
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   ├── Models/
│   │   └── Policies/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── routes/
│   │   └── api.php
│   ├── .env.example
│   └── composer.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Requirements

Install the following before running the project:

- PHP 8.3 or higher
- Composer
- Node.js and npm
- MySQL 8
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone <your-github-repository-url>
cd Mini-Task-Management
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install PHP dependencies:

```bash
composer install
```

Create the environment file:

```bash
copy .env.example .env
```

Generate the application key:

```bash
php artisan key:generate
```

### 3. Database Configuration

Create a MySQL database named:

```sql
CREATE DATABASE mini_task_management;
```

Update the backend `.env` file:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=mini_task_management
DB_USERNAME=root
DB_PASSWORD=
```

Update the database username and password if your MySQL configuration is different.

Run migrations and seed the default data:

```bash
php artisan migrate --seed
```

This creates the database tables and seeds the default roles, task statuses, and priorities.

### 4. Start the Laravel Backend

```bash
php artisan serve
```

Backend API:

```text
http://127.0.0.1:8000/api
```

Keep this terminal running.

### 5. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Running the Application

Start both servers:

| Application | Command | URL |
|---|---|---|
| Laravel Backend | `php artisan serve` | http://127.0.0.1:8000 |
| React Frontend | `npm run dev` | http://localhost:5173 |

Register an account and use the application. An Admin account must have the Admin role assigned to access administrative functions.

## Database Design

The main database tables include:

- `users`
- `roles`
- `tasks`
- `task_statuses`
- `task_priorities`
- `task_activities`
- `personal_access_tokens`

Additional Laravel framework tables support caching and queued jobs.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register` | Register a user |
| POST | `/api/login` | Login |
| POST | `/api/logout` | Logout |
| GET | `/api/user` | Get authenticated user |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get accessible tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/{id}` | Get task details |
| PUT | `/api/tasks/{id}` | Update a task |
| DELETE | `/api/tasks/{id}` | Delete a task (Admin only) |

### Administration

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/members` | Get members for task assignment |

Protected endpoints require authentication.

## Testing and Quality Checks

### Frontend

Run ESLint:

```bash
npm run lint
```

Build the production frontend:

```bash
npm run build
```

### Backend

Run Laravel tests:

```bash
php artisan test
```

## Project Goals

This project was developed to practice full-stack web development, including:

- RESTful API development
- React component-based development
- Laravel MVC architecture
- Database design and migrations
- Database seeders
- Authentication and authorization
- Role-based permissions
- CRUD operations
- Frontend and backend integration
