import os
import re
from datetime import date, time
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
import mysql.connector
from mysql.connector import Error

load_dotenv()
app = Flask(__name__)
CORS(app)

def get_db():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "gmt_employee_workspace"),
        port=int(os.getenv("DB_PORT", "3306"))
    )

def rows(query, params=(), one=False):
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(query, params)
        result = cursor.fetchone() if one else cursor.fetchall()
        return result
    finally:
        cursor.close()
        conn.close()

def execute(query, params=()):
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute(query, params)
        conn.commit()
        return cursor.lastrowid
    finally:
        cursor.close()
        conn.close()

def fail(message, status=400):
    return jsonify({"error": message}), status

def valid_date(value):
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        return None

def valid_time(value):
    try:
        return time.fromisoformat(value)
    except (TypeError, ValueError):
        return None

@app.get("/api/health")
def health():
    try:
        rows("SELECT 1 AS ok", one=True)
        return jsonify({"status": "ok", "database": "connected"})
    except Error as exc:
        return fail(f"Database connection failed: {exc}", 500)

# ---------------- Meetings ----------------
@app.get("/api/meetings")
def get_meetings():
    data = rows("""SELECT id, title, DATE_FORMAT(meeting_date,'%Y-%m-%d') AS meeting_date,
                   TIME_FORMAT(meeting_time,'%H:%i') AS meeting_time, description,
                   meeting_mode, meeting_link, location
                   FROM meetings ORDER BY meeting_date, meeting_time""")
    return jsonify(data)

@app.post("/api/meetings")
def create_meeting():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    meeting_date = data.get("meeting_date")
    meeting_time = data.get("meeting_time")
    mode = data.get("meeting_mode")
    description = (data.get("description") or "").strip()
    link = (data.get("meeting_link") or "").strip() or None
    location = (data.get("location") or "").strip() or None

    if not title or not valid_date(meeting_date) or not valid_time(meeting_time):
        return fail("Enter a title, valid date and time.")
    if mode not in ("Online", "Offline"):
        return fail("Choose Online or Offline meeting mode.")
    if mode == "Online":
        if not link or not re.match(r"^https?://", link, re.I):
            return fail("Enter a valid online meeting URL starting with http:// or https://.")
        location = None
    else:
        if not location:
            return fail("Enter the physical meeting location.")
        link = None

    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("""INSERT INTO meetings
            (title, meeting_date, meeting_time, description, meeting_mode, meeting_link, location)
            VALUES (%s,%s,%s,%s,%s,%s,%s)""",
            (title, meeting_date, meeting_time, description, mode, link, location))
        meeting_id = cursor.lastrowid
        cursor.execute("""INSERT INTO notifications
            (title,message,notification_type,reference_id)
            VALUES (%s,%s,'meeting',%s)""",
            ("New meeting scheduled", f"{title} — {meeting_date} at {meeting_time}", meeting_id))
        conn.commit()
        return jsonify({"message": "Meeting created", "id": meeting_id}), 201
    except Error as exc:
        conn.rollback()
        return fail(str(exc), 500)
    finally:
        cursor.close()
        conn.close()

@app.put("/api/meetings/<int:meeting_id>")
def update_meeting(meeting_id):
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    meeting_date = data.get("meeting_date")
    meeting_time = data.get("meeting_time")
    mode = data.get("meeting_mode")
    description = (data.get("description") or "").strip()
    link = (data.get("meeting_link") or "").strip() or None
    location = (data.get("location") or "").strip() or None
    if not title or not valid_date(meeting_date) or not valid_time(meeting_time):
        return fail("Enter a title, valid date and time.")
    if mode == "Online":
        if not link or not re.match(r"^https?://", link, re.I):
            return fail("Enter a valid online meeting URL.")
        location = None
    elif mode == "Offline":
        if not location:
            return fail("Enter the physical meeting location.")
        link = None
    else:
        return fail("Choose Online or Offline meeting mode.")
    try:
        execute("""UPDATE meetings SET title=%s, meeting_date=%s, meeting_time=%s,
            description=%s, meeting_mode=%s, meeting_link=%s, location=%s WHERE id=%s""",
            (title, meeting_date, meeting_time, description, mode, link, location, meeting_id))
        return jsonify({"message": "Meeting updated"})
    except Error as exc:
        return fail(str(exc), 500)

@app.delete("/api/meetings/<int:meeting_id>")
def delete_meeting(meeting_id):
    try:
        execute("DELETE FROM notifications WHERE notification_type='meeting' AND reference_id=%s", (meeting_id,))
        execute("DELETE FROM meetings WHERE id=%s", (meeting_id,))
        return jsonify({"message": "Meeting deleted"})
    except Error as exc:
        return fail(str(exc), 500)

# ---------------- Announcements ----------------
@app.get("/api/announcements")
def get_announcements():
    data = rows("""SELECT id,title,description,category,
        DATE_FORMAT(announcement_date,'%Y-%m-%d') AS announcement_date,
        CASE WHEN announcement_time IS NULL THEN NULL
             ELSE TIME_FORMAT(announcement_time,'%H:%i') END AS announcement_time
        FROM announcements ORDER BY created_at DESC""")
    return jsonify(data)

@app.post("/api/announcements")
def create_announcement():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    description = (data.get("description") or "").strip()
    category = data.get("category")
    announcement_date = data.get("announcement_date")
    announcement_time = data.get("announcement_time")
    categories = ("General", "Important", "Event", "Holiday", "Policy Update")
    if not title or not description or not valid_date(announcement_date):
        return fail("Enter title, description and a valid date.")
    if category not in categories:
        return fail("Choose a valid announcement category.")
    if category == "Holiday":
        announcement_time = None
    elif not valid_time(announcement_time):
        return fail("Select an announcement time.")
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""INSERT INTO announcements
            (title,description,category,announcement_date,announcement_time)
            VALUES (%s,%s,%s,%s,%s)""",
            (title,description,category,announcement_date,announcement_time))
        announcement_id = cursor.lastrowid
        cursor.execute("""INSERT INTO notifications
            (title,message,notification_type,reference_id)
            VALUES (%s,%s,'announcement',%s)""",
            ("New announcement", f"{category}: {title}", announcement_id))
        conn.commit()
        return jsonify({"message": "Announcement created", "id": announcement_id}), 201
    except Error as exc:
        return fail(str(exc), 500)
    finally:
        try:
            cursor.close()
            conn.close()
        except Exception:
            pass

@app.delete("/api/announcements/<int:announcement_id>")
def delete_announcement(announcement_id):
    try:
        execute("DELETE FROM notifications WHERE notification_type='announcement' AND reference_id=%s", (announcement_id,))
        execute("DELETE FROM announcements WHERE id=%s", (announcement_id,))
        return jsonify({"message": "Announcement deleted"})
    except Error as exc:
        return fail(str(exc), 500)

# ---------------- Notifications ----------------
@app.get("/api/notifications")
def get_notifications():
    data = rows("""SELECT id,title,message,notification_type,reference_id,is_read,
        DATE_FORMAT(created_at,'%Y-%m-%d %H:%i:%s') AS created_at
        FROM notifications ORDER BY created_at DESC""")
    unread = sum(1 for item in data if not item["is_read"])
    return jsonify({"items": data, "unread_count": unread})

@app.patch("/api/notifications/<int:notification_id>/read")
def mark_read(notification_id):
    execute("UPDATE notifications SET is_read=TRUE WHERE id=%s", (notification_id,))
    return jsonify({"message": "Notification marked as read"})

@app.patch("/api/notifications/read-all")
def mark_all_read():
    execute("UPDATE notifications SET is_read=TRUE")
    return jsonify({"message": "All notifications marked as read"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=True)
