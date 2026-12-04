CREATE DATABASE IF NOT EXISTS project_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'project_user'@'localhost' IDENTIFIED BY 'MyPass@123';
GRANT ALL PRIVILEGES ON project_db.* TO 'project_user'@'localhost';
FLUSH PRIVILEGES;
