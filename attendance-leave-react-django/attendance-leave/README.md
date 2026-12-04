# Attendance & Leave Management (Member 3)

Stack: React (Vite) + Python / Django / Django REST Framework + MySQL

```
attendance-leave/
  database/schema.sql      -> creates the MySQL database
  backend/                 -> Django + DRF API (http://127.0.0.1:8000/api/)
  frontend/                -> React app (http://localhost:5173)
```

## One-time setup

### 1. MySQL
Run `database/schema.sql` (creates the `attendance_leave` database):
```
mysql -u root -p < database/schema.sql
```
Put your MySQL password in `backend/config/settings.py` (DB_PASSWORD),
or set the env variables listed in `backend/.env.example`.

### 2. Backend
```
cd backend
python -m venv venv
venv\Scripts\activate          (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo     (optional sample data)
```
If `pip install mysqlclient` fails on Windows: `pip install mysqlclient --only-binary :all:`
On Ubuntu: `sudo apt install libmysqlclient-dev pkg-config`

### 3. Frontend
```
cd frontend
npm install
```

## Run (every time)
Terminal 1:
```
cd backend
venv\Scripts\activate
python manage.py runserver
```
Terminal 2:
```
cd frontend
npm run dev
```
Open http://localhost:5173

## API
GET  /api/attendance/summary/        dashboard numbers
GET  /api/attendance/today/          today's record
POST /api/attendance/check-in/       check in
POST /api/attendance/check-out/      check out
GET  /api/attendance/?status=Late    history (filter optional)
GET/POST /api/leaves/  (?mine=1, ?status=Pending)   list / apply leave
POST /api/leaves/<id>/approve/ and /reject/

Demo notes: no login; everything runs as "John Doe" (DEMO_EMPLOYEE in settings).
Check-ins after 09:30 are marked Late.
