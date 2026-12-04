# Project Setup

## 1. Database (MySQL)
mysql -u root -p < database/create_database.sql

## 2. Backend
cd backend
python -m venv venv
venv\Scripts\activate        # Windows  (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env       # Mac/Linux: cp .env.example .env  -> then edit passwords
python manage.py makemigrations module2 module3 module4 module5
python manage.py migrate
python manage.py runserver   # http://localhost:8000

## 3. Frontend
cd frontend
npm install
npm run dev                  # http://localhost:5173

## Git workflow
- Branches: feature/module2, feature/module3 ...
- Each member edits ONLY their own folders:
  frontend/src/modules/moduleX  and  backend/moduleX
- Open a Pull Request into main; Member 1 reviews and merges.
