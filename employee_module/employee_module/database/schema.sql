-- Run this ONCE in MySQL (Workbench or command line) before starting Django.
-- Django creates the tables itself with: python manage.py migrate

CREATE DATABASE IF NOT EXISTS employee_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE employee_db;
