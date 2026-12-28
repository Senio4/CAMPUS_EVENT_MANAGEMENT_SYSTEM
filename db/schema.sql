CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  last_name VARCHAR(80),
  student_id VARCHAR(20) UNIQUE,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role ENUM('student','organizer','instructor','admin') NOT NULL DEFAULT 'student',
  college VARCHAR(20),
  program VARCHAR(150),
  department VARCHAR(150),
  year_level VARCHAR(30),
  section VARCHAR(255),
  organizer_position VARCHAR(150),
  organizer_office VARCHAR(150),
  avatar_path VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  banner_path VARCHAR(255),
  venue_key VARCHAR(50) NOT NULL DEFAULT 'gym',
  venue_detail VARCHAR(255),
  starts_at VARCHAR(16) NOT NULL,
  ends_at VARCHAR(16) NOT NULL,
  capacity INT NOT NULL DEFAULT 50,
  eligible_colleges VARCHAR(255),
  status ENUM('draft','open','full','ongoing','completed','cancelled') NOT NULL DEFAULT 'draft',
  organizer_id INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (status),
  INDEX (starts_at),
  FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  user_id INT NOT NULL,
  qr_token VARCHAR(64) NOT NULL UNIQUE,
  present TINYINT NOT NULL DEFAULT 0,
  present_at DATETIME NULL,
  reg_name VARCHAR(150),
  reg_department VARCHAR(150),
  reg_program VARCHAR(150),
  reg_year_level VARCHAR(30),
  reg_section VARCHAR(30),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (event_id, user_id),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);