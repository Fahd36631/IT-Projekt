-- MySQL schema for IT Ticket System

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  role ENUM('HEAD','TECH','EMP') NOT NULL,
  department VARCHAR(120) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  created_by INT NOT NULL,
  assignee_id INT NULL,
  device_type VARCHAR(40) NOT NULL,
  device_category VARCHAR(120) NULL,
  priority ENUM('LOW','MED','HIGH','URGENT') NOT NULL DEFAULT 'MED',
  status ENUM('NEW','ASSIGNED','IN_PROGRESS','DONE','DEFECT','RETURNED') NOT NULL DEFAULT 'NEW',
  defect_reason TEXT NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_assignee (assignee_id),
  INDEX idx_priority (priority),
  INDEX idx_created_at (created_at),
  CONSTRAINT fk_tickets_creator FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT fk_tickets_assignee FOREIGN KEY (assignee_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS ticket_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  actor_id INT NOT NULL,
  action ENUM('CREATE','ASSIGN','START','RESOLVE','DEFECT','RETURN','COMMENT') NOT NULL,
  message TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ticket (ticket_id),
  CONSTRAINT fk_logs_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id),
  CONSTRAINT fk_logs_actor FOREIGN KEY (actor_id) REFERENCES users(id)
);

-- Seed sample users (passwords need hashing in app; placeholders only)
-- Use backend /users API to create real users securely.

-- Admin (Head of IT) seed
-- Email: IT-M@moia.gov.sa
-- Password (bcrypt 10 rounds) for "IT1234@$"
INSERT INTO users (name, email, role, department, is_active, password_hash)
VALUES ('مدير تقنية المعلومات', 'IT-M@moia.gov.sa', 'HEAD', 'تقنية المعلومات', 1,
        '$2b$10$3wNWFNHoz5phIwJC1jpzr.EWbz/qmDcBvHPgw.JWyOoZF.uPVjQOC')
ON DUPLICATE KEY UPDATE email = email;

-- Examples to add more users (duplicate and change fields):
-- فني دعم
-- INSERT INTO users (name, email, role, department, is_active, password_hash)
-- VALUES ('فني أحمد', 'tech1@moia.gov.sa', 'TECH', 'تقنية المعلومات', 1, '$2b$10$3wNWFNHoz5phIwJC1jpzr.EWbz/qmDcBvHPgw.JWyOoZF.uPVjQOC');
-- موظف عادي
-- INSERT INTO users (name, email, role, department, is_active, password_hash)
-- VALUES ('موظف محمد', 'emp1@moia.gov.sa', 'EMP', 'الشؤون الإدارية', 1, '$2b$10$3wNWFNHoz5phIwJC1jpzr.EWbz/qmDcBvHPgw.JWyOoZF.uPVjQOC');

