
-- You should create these tables in your MySQL database 
CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email  VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

CREATE TABLE denied_commands (
  id INT AUTO_INCREMENT PRIMARY KEY,
  command VARCHAR(255) NOT NULL UNIQUE,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES admins(id) ON DELETE SET NULL
);

CREATE TABLE denied_queries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  query TEXT NOT NULL,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (query(255)),
  FOREIGN KEY (created_by) REFERENCES admins(id) ON DELETE SET NULL
);


CREATE TABLE media (
  id INT AUTO_INCREMENT PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  orginal_name VARCHAR(255) NOT NULL,
  file_type ENUM('image', 'video') NOT NULL,
  file_size BIGINT NOT NULL,
  file_path VARCHAR(255) ,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE product (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE product_media (
    product_id INT NOT NULL,
    media_id INT NOT NULL,
    PRIMARY KEY (product_id, media_id),
    FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE CASCADE,
    FOREIGN KEY (media_id) REFERENCES media(id) ON DELETE CASCADE
);

