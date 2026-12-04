# Employee Management Module (Member 2)

React + Django REST Framework + MySQL

Features: employee list, profile page, add employee, edit, delete, search and filter.

## Before you start (install once)
- Python 3.10+  (python.org)
- Node.js 18+   (nodejs.org)
- MySQL 8       (server must be running)

## 1. Create the database
Open MySQL Workbench or the MySQL command line and run:

    CREATE DATABASE employee_db CHARACTER SET utf8mb4;

(the same command is in database/schema.sql)

## 2. Run the backend (Terminal 1)

    cd backend
    python -m venv venv
    venv\Scripts\activate            (Windows)
    source venv/bin/activate         (Mac/Linux)
    pip install -r requirements.txt

Open backend/config/settings.py and set DB_PASSWORD to your MySQL password.

    python manage.py migrate
    python manage.py seed_employees  (optional: adds 6 sample employees)
    python manage.py runserver

Backend runs at http://localhost:8000/api/employees/

## 3. Run the frontend (Terminal 2)

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173

## API endpoints
| Method    | URL                           | What it does                              |
|-----------|-------------------------------|-------------------------------------------|
| GET       | /api/employees/               | List. Use ?search=  ?department=  ?status= |
| POST      | /api/employees/               | Add employee                              |
| GET       | /api/employees/<id>/          | Profile                                   |
| PUT/PATCH | /api/employees/<id>/          | Edit                                      |
| DELETE    | /api/employees/<id>/          | Delete                                    |
| GET       | /api/employees/departments/   | Distinct departments (for the filter)     |

## Run backend tests
    cd backend
    python manage.py test
(uses a temporary test database; your MySQL user needs permission to create one)

## Troubleshooting
- "Access denied for user root": wrong DB_PASSWORD in settings.py.
- "Unknown database employee_db": do step 1.
- Page shows "Cannot reach the server": the Django server is not running.
- Quick test without MySQL: set USE_SQLITE = True in settings.py.
