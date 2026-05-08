# TaskManager

A full-stack task management application built with React and Express. Users can create projects, manage tasks in a kanban board, form teams, and see real-time updates when tasks change.

---

## Tech Stack

**Frontend**

- React 19 + Vite
- Tailwind CSS
- Axios
- React Router DOM
- Socket.io Client

**Backend**

- Node.js + Express
- MySQL + Sequelize ORM
- JWT Authentication
- Socket.io
- bcryptjs

---

## Features

- User authentication (register, login, logout) with JWT
- Role based access control (admin, manager, member)
- Create, edit, and delete projects
- Kanban board with four columns (To Do, In Progress, In Review, Completed)
- Real-time task updates using Socket.io
- Task assignment and due dates with overdue detection
- Teams — create teams, add and remove members with roles
- My Tasks page showing all tasks assigned to the logged in user
- Profile page with username, email, and password management

---

## Project Structure

```
task-manager/
├── Backend/
│   ├── config/
│   │   └── database.js         # Sequelize + MySQL connection
│   ├── controllers/
│   │   ├── authController.js   # Register, login, profile, password
│   │   ├── projectController.js
│   │   ├── taskController.js
│   │   └── teamController.js
│   ├── middleware/
│   │   ├── auth.js             # JWT verification
│   │   └── rbac.js             # Role based access control
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   ├── Task.js
│   │   ├── Team.js
│   │   ├── TeamMember.js
│   │   └── index.js            # Model associations
│   ├── routes/
│   │   ├── auth.js
│   │   ├── projectRoutes.js
│   │   ├── taskRoutes.js
│   │   └── teamRoutes.js
│   ├── server.js
│   └── .env
│
└── Frontend/
    └── src/
        ├── context/
        │   └── AuthContext.jsx  # Global auth state
        ├── hooks/
        │   ├── useAuth.js       # Auth context hook
        │   └── useSocket.js     # Socket.io hook
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   ├── ProjectPage.jsx
        │   ├── MyTasks.jsx
        │   ├── TeamsPage.jsx
        │   └── ProfilePage.jsx
        ├── services/
        │   ├── api.js           # Axios instance + interceptors
        │   ├── authService.js
        │   ├── projectService.js
        │   ├── taskService.js
        │   └── teamService.js
        └── App.jsx
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MySQL (running on port 3306)

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/task-manager.git
cd task-manager
```

### 2. Set up the database

Open MySQL and run:

```sql
CREATE DATABASE IF NOT EXISTS taskmanager;
CREATE USER IF NOT EXISTS 'taskuser'@'localhost' IDENTIFIED BY 'taskpass123';
GRANT ALL PRIVILEGES ON taskmanager.* TO 'taskuser'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Set up the backend

```bash
cd Backend
npm install
```

Create a `.env` file in the `Backend` folder:

```env
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=taskmanager
DB_USER=taskuser
DB_PASSWORD=taskpass123
DB_DIALECT=mysql
JWT_SECRET=your_secret_key_here
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 4. Set up the frontend

```bash
cd Frontend
npm install
npm run dev
```

Open your browser and go to `http://localhost:5173`

---

## API Endpoints

### Auth

| Method | Endpoint           | Access    | Description                  |
| ------ | ------------------ | --------- | ---------------------------- |
| POST   | /api/auth/register | Public    | Register a new user          |
| POST   | /api/auth/login    | Public    | Login and receive a token    |
| GET    | /api/auth/profile  | Protected | Get logged in user's profile |
| PUT    | /api/auth/profile  | Protected | Update username and email    |
| PUT    | /api/auth/password | Protected | Update password              |

### Projects

| Method | Endpoint                | Access    | Description                         |
| ------ | ----------------------- | --------- | ----------------------------------- |
| GET    | /api/projects           | Protected | Get all projects for logged in user |
| POST   | /api/projects           | Protected | Create a new project                |
| GET    | /api/projects/:id       | Protected | Get a single project with tasks     |
| PUT    | /api/projects/:id       | Protected | Update a project                    |
| DELETE | /api/projects/:id       | Protected | Delete a project                    |
| POST   | /api/projects/:id/tasks | Protected | Create a task in a project          |

### Tasks

| Method | Endpoint            | Access    | Description                              |
| ------ | ------------------- | --------- | ---------------------------------------- |
| GET    | /api/tasks/my-tasks | Protected | Get all tasks assigned to logged in user |
| GET    | /api/tasks/:id      | Protected | Get a single task                        |
| PUT    | /api/tasks/:id      | Protected | Update a task                            |
| DELETE | /api/tasks/:id      | Manager+  | Delete a task                            |

### Teams

| Method | Endpoint                       | Access    | Description                      |
| ------ | ------------------------------ | --------- | -------------------------------- |
| GET    | /api/teams                     | Protected | Get all teams for logged in user |
| POST   | /api/teams                     | Protected | Create a new team                |
| GET    | /api/teams/:id                 | Member    | Get a single team with members   |
| DELETE | /api/teams/:id                 | Owner     | Delete a team                    |
| POST   | /api/teams/:id/members         | Owner     | Add a member to a team           |
| DELETE | /api/teams/:id/members/:userId | Owner     | Remove a member from a team      |

---

## User Roles

| Role    | Permissions                                   |
| ------- | --------------------------------------------- |
| admin   | Full access — create, edit, delete everything |
| manager | Create, edit, and delete tasks                |
| member  | Create and edit tasks only                    |

The first user to register is automatically assigned the admin role.

---

## Real-time Updates

Socket.io is used to broadcast task changes to all users viewing the same project. When a task is created, updated, or deleted, all connected clients in that project's room receive the update instantly without refreshing.

---

## License

MIT
