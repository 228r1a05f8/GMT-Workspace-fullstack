# Member 5 – Meetings & Announcements

Full-stack module for GMT Employee Workspace: React + Flask (Python) + MySQL.

## Folder layout
- `frontend/` – React UI (Vite)
- `backend/` – Flask REST API and MySQL schema

## 1. Database setup
1. Install and start MySQL Server.
2. Open MySQL Workbench or MySQL command line.
3. Run `backend/schema.sql`.
4. Copy `backend/.env.example` to `backend/.env` and enter your MySQL password.

## 2. Start the Python backend (PowerShell)
```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env and set DB_PASSWORD
python app.py
```
Backend runs at `http://localhost:5000`. Test `http://localhost:5000/api/health`.

If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`, then activate again.

## 3. Start React frontend (new terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

## 4. Important behavior
- Online meetings require an `http://` or `https://` meeting link.
- Offline meetings require a physical location.
- Holiday announcements do not ask for a time; MySQL stores `NULL`.
- Creating a meeting or announcement automatically creates a notification.
- Notification count shows unread items; individual and all-read actions are included.

## 5. API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/meetings` | List meetings |
| POST | `/api/meetings` | Create meeting |
| PUT | `/api/meetings/<id>` | Update meeting |
| DELETE | `/api/meetings/<id>` | Delete meeting |
| GET | `/api/announcements` | List announcements |
| POST | `/api/announcements` | Create announcement |
| DELETE | `/api/announcements/<id>` | Delete announcement |
| GET | `/api/notifications` | List notifications and unread count |
| PATCH | `/api/notifications/<id>/read` | Mark one read |
| PATCH | `/api/notifications/read-all` | Mark all read |

## 6. GitHub workflow (Member 5)
Use your existing team repository and branch:
```powershell
cd "C:\path\to\GMT-Employee-Workspace"
git status
git switch member-5-meetings
git pull origin member-5-meetings
```
Copy the `backend` and `frontend` folders from this project into the team repository. If the team already has a React app, do not replace its root `package.json`; instead integrate the `frontend/src/App.jsx` component and styles into the existing app and coordinate the API URL with Member 1.

Then:
```powershell
git add backend frontend
git status
git commit -m "Add Member 5 meetings announcements and notifications module"
git push -u origin member-5-meetings
```
Open GitHub → `228r1a05f8/GMT-Employee-Workspace` → Compare & pull request → base `main`, compare `member-5-meetings`. Ask Member 1 to review and merge.

## Notes
- This starter uses a local development API URL in `frontend/src/App.jsx`; change `API` when the team deploys the backend.
- This is a module-level starter, not a complete login/role-based access system. Connect it to the team's employee ID/session when authentication is integrated.
- Do not commit `backend/.env`, virtual environments, or `node_modules`.
