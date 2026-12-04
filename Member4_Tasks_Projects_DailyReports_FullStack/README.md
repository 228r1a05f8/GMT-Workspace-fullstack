# Member 4 – Tasks, Projects & Daily Reports

Full-stack module for the Employee Workspace:
- **Frontend:** React + Vite
- **Backend:** Python + Flask REST API
- **Database:** MySQL

## Features
1. Task assignment interface (title, description, assignee, project, priority, due date)
2. Project tracking (create projects and view progress)
3. Task status updates (To Do, In Progress, Review, Completed)
4. Daily work report form
5. Reports history with date and employee filters

## Requirements
- Node.js 18+
- Python 3.10+
- MySQL 8+

## 1. Create the database
Open MySQL Workbench or the MySQL command line and run:

```sql
CREATE DATABASE employee_workspace;
```

The backend automatically creates the required tables when it starts.

## 2. Configure the backend
Open a terminal in `backend`:

```powershell
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and update your MySQL username/password:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=employee_workspace
```

Start the API:

```powershell
python app.py
```

API runs at `http://localhost:5000`.

## 3. Start the React frontend
Open a second terminal in `frontend`:

```powershell
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## 4. Connect to your team's employee data
This starter module uses an `employees` table containing `id`, `name`, and `email`.
The backend creates a small sample `employees` table only if it does not already exist.
If your team already has an employee table, update the employee query and foreign-key references in `backend/app.py` to match your schema. Avoid creating a second employee table in the shared project.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/employees` | List employees |
| GET, POST | `/api/projects` | List/create projects |
| GET, POST | `/api/tasks` | List/create tasks |
| PATCH | `/api/tasks/<id>/status` | Update task status |
| GET, POST | `/api/reports` | List/create daily reports |
| GET | `/api/health` | API health check |

## Notes for team integration
- Keep this module in its own folder/branch and merge the frontend routes/components into the common React app.
- The frontend API base URL is configured in `frontend/src/api.js`.
- This is a development starter: add login/authentication and role-based authorization before production use.
