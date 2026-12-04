-- MySQL: run this ONCE to create the database.
-- Tables are created automatically by Django (python manage.py migrate).
-- The table definitions below are for reference only.

CREATE DATABASE IF NOT EXISTS attendance_leave
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- USE attendance_leave;
--
-- CREATE TABLE attendance_attendance (
--   id BIGINT AUTO_INCREMENT PRIMARY KEY,
--   employee VARCHAR(100) NOT NULL,
--   date DATE NOT NULL,
--   check_in TIME NULL,
--   check_out TIME NULL,
--   status VARCHAR(10) NOT NULL,
--   UNIQUE KEY uniq_emp_date (employee, date)
-- );
--
-- CREATE TABLE attendance_leaverequest (
--   id BIGINT AUTO_INCREMENT PRIMARY KEY,
--   employee VARCHAR(100) NOT NULL,
--   leave_type VARCHAR(10) NOT NULL,
--   from_date DATE NOT NULL,
--   to_date DATE NOT NULL,
--   reason LONGTEXT NOT NULL,
--   status VARCHAR(10) NOT NULL DEFAULT 'Pending',
--   created_at DATETIME(6) NOT NULL
-- );
