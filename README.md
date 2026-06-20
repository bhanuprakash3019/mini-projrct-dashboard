# TaskSphere - Mini Project Management Portal

TaskSphere is a premium, full-stack Project Management Portal designed with a futuristic glassmorphic visual identity, real-time dashboard analytics, and modular architecture. 

It is built as a complete, production-ready submission for a full-stack application hiring assessment.

---

## Key Features

- **JWT Authentication**: Secure user registration, sign-in, and auto-session restoration with token storage.
- **Task Workspace**:
  - View all tasks in a choice of **Glass Card Grid** or **Interactive Data Table**.
  - Create new tasks with title and minimum 20-character description validation.
  - Delete tasks securely with verification dialogs.
  - Quick-action toggles: Mark as Complete, Start (In Progress), Pause (Pending).
- **Advanced Control Filters**:
  - Filter tasks instantly by status (Pending, In Progress, Completed).
  - Search title/description with custom debounced query matching.
  - Sort tasks dynamically by newest, oldest, or alphabetical order.
  - Responsive pagination.
- **Premium Visualization & Stats**:
  - Top metrics panel summarizing Task Counts (Total, Pending, In Progress, Completed).
  - CSS-animated, dynamic **Task Distribution Bar Chart** widget.
- **Aesthetic Visual Identity**:
  - Fluid, animated mesh gradient background.
  - Soft glowing ambient lights and drifting low-opacity geometric particles.
  - 100% responsive layout scaling smoothly from mobile screens to widescreen displays.
  - Smooth light/dark theme transition toggle.
  - Micro-interactions (hover scale-ups, sliding toasts, glowing focus outline).

---

## Technology Stack

- **Frontend**: React (Vite-powered Single Page App), Axios, React Router v6, Lucide Icons, Vanilla CSS (CSS variables and animations).
- **Backend**: Node.js + Express.js REST API with input sanitization and JWT authorization middleware.
- **Database (Dual-Mode)**: MongoDB (via Mongoose) with an automatic, zero-dependency **SQLite fallback**!

> [!NOTE]
> **Zero-Dependency SQLite Fallback**: To ensure the project runs seamlessly out-of-the-box for assessment without requiring a MongoDB daemon running on your system, the server will check for `MONGO_URI`. If it is absent or connection fails, the system automatically initializes an SQLite database file (`backend/database.sqlite`) and runs all schemas.

---

## Directory Structure

```text
mini-project-management-portal/
├── backend/
│   ├── config/          # DB connection & dual-mode driver initialization
│   ├── controllers/     # Route controller logic (auth, tasks)
│   ├── middleware/      # JWT auth filter
│   ├── models/          # Unified MongoDB/SQLite data schemas (User, Task)
│   ├── routes/          # Express route definitions (auth, tasks)
│   ├── .env             # Backend variables
│   ├── package.json     # Node scripts & server-side dependencies
│   └── server.js        # Entry point for backend Express app
└── frontend/
    ├── src/
    │   ├── components/  # Reusable widgets (Navbar, StatsCard, CustomChart, TaskTable/Card)
    │   ├── contexts/    # React Contexts (AuthContext, ToastContext)
    │   ├── pages/       # Layout page views (Dashboard, AddTask, Login, Register)
    │   ├── services/    # Axios HTTP client service
    │   ├── styles/      # Vanilla CSS theme, background, and layouts
    │   ├── App.jsx      # Core Router & wrappers
    │   └── main.jsx     # App bootstrap
    ├── package.json     # Client-side dependencies
    └── vite.config.js   # Vite config file
```

---

## Setup & Running Locally

Ensure you have **Node.js** (v18+) installed.

### 1. Configure Environment Variables
Inside the `backend/` directory, create a `.env` file (one has been pre-configured for you):
```env
PORT=5001
JWT_SECRET=production_ready_secret_key_123_456
MONGO_URI=
```
*Note: Leave `MONGO_URI` empty to use the automatic SQLite file fallback.*

### 2. Fast Track: Run Concurrently from Project Root
You can install and run both frontend and backend concurrently with simple scripts from the root directory:

**Install all dependencies:**
```bash
npm run install-all
```

**Run both services together:**
```bash
npm start
```
- The backend API server will boot on `http://localhost:5001`.
- The Vite React dev server will launch on `http://localhost:5173`.

### 3. Alternative: Running Separately

**Backend:**
```bash
cd backend
npm install
npm start
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## API Documentation

All request payloads and response objects return JSON. Under auth middleware, request headers must include `Authorization: Bearer <token>`.

### Authentication Endpoints

#### `POST /api/auth/register`
Creates a new user account.
- **Request Body**:
  ```json
  {
    "username": "johndoe",
    "email": "john@example.com",
    "password": "secretpassword"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "token": "eyJhbGciOi...",
    "user": { "id": 1, "username": "johndoe", "email": "john@example.com" }
  }
  ```

#### `POST /api/auth/login`
Authenticates user and signs token. Accepts email or username.
- **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "secretpassword"
  }
  ```
- **Response (200 OK)**: Similar to registration response.

#### `GET /api/auth/me`
Retrieves current user details based on bearer token.

---

### Task Endpoints (Protected)

#### `GET /api/tasks`
Retrieves a paginated list of tasks matching filters, sorted by request.
- **Query Params**:
  - `status`: `Pending` | `In Progress` | `Completed`
  - `search`: Filter matching title or description
  - `sortBy`: `created_at` (default) | `title`
  - `sortOrder`: `asc` | `desc`
  - `page`: Page index (default: `1`)
  - `limit`: Task count per page (default: `10`)
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "tasks": [
      {
        "_id": 1,
        "title": "Design Mockups",
        "description": "Create high fidelity design screens for task manager",
        "status": "Completed",
        "user_id": 1,
        "created_at": "2026-06-20T16:53:06.000Z"
      }
    ],
    "pagination": { "page": 1, "limit": 10, "totalPages": 1, "totalTasks": 1 }
  }
  ```

#### `POST /api/tasks`
Creates a new task.
- **Request Body**:
  ```json
  {
    "title": "Build API Endpoints",
    "description": "Develop and document backend rest routes for task CRUD operations.",
    "status": "Pending"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "task": { ... },
    "message": "Task created successfully"
  }
  ```

#### `PUT /api/tasks/:id`
Updates a task's title, description, or status.
- **Request Body**:
  ```json
  {
    "status": "In Progress"
  }
  ```

#### `DELETE /api/tasks/:id`
Deletes a task by ID.

#### `GET /api/tasks/stats`
Retrieves counts of tasks grouped by status.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "stats": { "total": 1, "pending": 0, "inProgress": 1, "completed": 0 }
  }
  ```
