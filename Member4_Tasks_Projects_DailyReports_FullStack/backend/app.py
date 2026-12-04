import os
from datetime import date, datetime
from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
from dotenv import load_dotenv

load_dotenv()
app = Flask(__name__)
CORS(app)

DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": int(os.getenv("DB_PORT", "3306")),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", ""),
    "database": os.getenv("DB_NAME", "employee_workspace"),
}

def get_db():
    return mysql.connector.connect(**DB_CONFIG)

def query(sql, params=(), fetch=False, many=False):
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(sql, params if not many else params)
        result = cursor.fetchall() if fetch else None
        if not fetch:
            conn.commit()
            result = cursor.lastrowid
        return result
    finally:
        cursor.close()
        conn.close()

def init_db():
    conn = get_db()
    cur = conn.cursor()
    statements = [
        """CREATE TABLE IF NOT EXISTS employees (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            email VARCHAR(160) NOT NULL UNIQUE
        )""",
        """CREATE TABLE IF NOT EXISTS projects (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(160) NOT NULL,
            description TEXT,
            start_date DATE,
            end_date DATE,
            status ENUM('Planned','Active','On Hold','Completed') DEFAULT 'Planned',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )""",
        """CREATE TABLE IF NOT EXISTS tasks (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(180) NOT NULL,
            description TEXT,
            assignee_id INT,
            project_id INT,
            priority ENUM('Low','Medium','High','Urgent') DEFAULT 'Medium',
            status ENUM('To Do','In Progress','Review','Completed') DEFAULT 'To Do',
            due_date DATE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (assignee_id) REFERENCES employees(id) ON DELETE SET NULL,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
        )""",
        """CREATE TABLE IF NOT EXISTS daily_reports (
            id INT AUTO_INCREMENT PRIMARY KEY,
            employee_id INT NOT NULL,
            report_date DATE NOT NULL,
            work_summary TEXT NOT NULL,
            hours DECIMAL(4,1) NOT NULL,
            blockers TEXT,
            next_day_plan TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
        )"""
    ]
    for statement in statements:
        cur.execute(statement)
    # Seed demo employees only when the table is empty.
    cur.execute("SELECT COUNT(*) AS total FROM employees")
    if cur.fetchone()[0] == 0:
        cur.executemany(
            "INSERT INTO employees (name,email) VALUES (%s,%s)",
            [("Aarav Sharma","aarav@example.com"),("Diya Reddy","diya@example.com"),
             ("Rahul Kumar","rahul@example.com")]
        )
    conn.commit()
    cur.close()
    conn.close()

@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "Member 4 API"})

@app.get("/api/employees")
def employees():
    return jsonify(query("SELECT id,name,email FROM employees ORDER BY name", fetch=True))

@app.route("/api/projects", methods=["GET", "POST"])
def projects():
    if request.method == "GET":
        rows = query("""
            SELECT p.*, COUNT(t.id) AS task_count,
            SUM(CASE WHEN t.status='Completed' THEN 1 ELSE 0 END) AS completed_count
            FROM projects p LEFT JOIN tasks t ON t.project_id=p.id
            GROUP BY p.id ORDER BY p.created_at DESC
        """, fetch=True)
        for row in rows:
            row["progress"] = round((row["completed_count"] or 0) * 100 / row["task_count"]) if row["task_count"] else 0
            for key in ("start_date", "end_date"):
                if row[key]: row[key] = str(row[key])
            if row["created_at"]: row["created_at"] = row["created_at"].isoformat()
        return jsonify(rows)
    data = request.get_json() or {}
    if not data.get("name", "").strip():
        return jsonify({"error": "Project name is required"}), 400
    new_id = query(
        "INSERT INTO projects(name,description,start_date,end_date,status) VALUES(%s,%s,%s,%s,%s)",
        (data["name"].strip(), data.get("description"), data.get("start_date") or None,
         data.get("end_date") or None, data.get("status", "Planned"))
    )
    return jsonify({"id": new_id, "message": "Project created"}), 201

@app.route("/api/tasks", methods=["GET", "POST"])
def tasks():
    if request.method == "GET":
        rows = query("""
            SELECT t.*, e.name AS assignee_name, p.name AS project_name
            FROM tasks t LEFT JOIN employees e ON e.id=t.assignee_id
            LEFT JOIN projects p ON p.id=t.project_id
            ORDER BY t.created_at DESC
        """, fetch=True)
        for row in rows:
            if row["due_date"]: row["due_date"] = str(row["due_date"])
            if row["created_at"]: row["created_at"] = row["created_at"].isoformat()
        return jsonify(rows)
    data = request.get_json() or {}
    if not data.get("title", "").strip():
        return jsonify({"error": "Task title is required"}), 400
    new_id = query("""
        INSERT INTO tasks(title,description,assignee_id,project_id,priority,due_date)
        VALUES(%s,%s,%s,%s,%s,%s)
    """, (data["title"].strip(), data.get("description"),
          data.get("assignee_id") or None, data.get("project_id") or None,
          data.get("priority", "Medium"), data.get("due_date") or None))
    return jsonify({"id": new_id, "message": "Task assigned"}), 201

@app.patch("/api/tasks/<int:task_id>/status")
def update_task_status(task_id):
    data = request.get_json() or {}
    allowed = ["To Do", "In Progress", "Review", "Completed"]
    if data.get("status") not in allowed:
        return jsonify({"error": "Invalid task status"}), 400
    query("UPDATE tasks SET status=%s WHERE id=%s", (data["status"], task_id))
    return jsonify({"message": "Task status updated"})

@app.route("/api/reports", methods=["GET", "POST"])
def reports():
    if request.method == "GET":
        sql = """
            SELECT r.*, e.name AS employee_name FROM daily_reports r
            JOIN employees e ON e.id=r.employee_id WHERE 1=1
        """
        params = []
        if request.args.get("employee_id"):
            sql += " AND r.employee_id=%s"
            params.append(request.args["employee_id"])
        if request.args.get("date"):
            sql += " AND r.report_date=%s"
            params.append(request.args["date"])
        sql += " ORDER BY r.report_date DESC, r.created_at DESC"
        rows = query(sql, tuple(params), fetch=True)
        for row in rows:
            row["report_date"] = str(row["report_date"])
            row["hours"] = float(row["hours"])
            row["created_at"] = row["created_at"].isoformat()
        return jsonify(rows)
    data = request.get_json() or {}
    required = ["employee_id", "report_date", "work_summary", "hours"]
    if any(not data.get(k) for k in required):
        return jsonify({"error": "Employee, date, work summary and hours are required"}), 400
    try:
        hours = float(data["hours"])
        if hours <= 0 or hours > 24:
            raise ValueError()
    except (ValueError, TypeError):
        return jsonify({"error": "Hours must be between 0 and 24"}), 400
    new_id = query("""
        INSERT INTO daily_reports(employee_id,report_date,work_summary,hours,blockers,next_day_plan)
        VALUES(%s,%s,%s,%s,%s,%s)
    """, (data["employee_id"], data["report_date"], data["work_summary"].strip(),
          hours, data.get("blockers"), data.get("next_day_plan")))
    return jsonify({"id": new_id, "message": "Daily report submitted"}), 201

@app.errorhandler(Error)
def handle_db_error(error):
    return jsonify({"error": "Database error. Check MySQL is running and backend/.env settings.", "details": str(error)}), 500

@app.errorhandler(Exception)
def handle_error(error):
    app.logger.exception(error)
    return jsonify({"error": "Unexpected server error", "details": str(error)}), 500

if __name__ == "__main__":
    try:
        init_db()
        print("Database tables are ready.")
    except Error as exc:
        print("Could not initialize database:", exc)
        print("Create the database and check backend/.env before starting.")
        raise
    app.run(debug=True, port=5000)
