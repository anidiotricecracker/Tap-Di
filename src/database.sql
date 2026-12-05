CREATE DATABASE IF NOT EXISTS bookstore_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bookstore_db;

CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(150) NOT NULL,
    price DECIMAL(10, 0) NOT NULL,
    description TEXT,
    image VARCHAR(255),
    category_id INT,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

INSERT INTO categories (name) VALUES 
('Công nghệ thông tin'),
('Văn học'),
('Kỹ năng sống');

INSERT INTO books (title, author, price, description, category_id) VALUES 
('Lập trình Web với Node.js & Express', 'Nguyễn Văn A', 150000, 'Giáo trình thực hành xây dựng ứng dụng web Fullstack.', 1),
('Nhà Giả Kim', 'Paulo Coelho', 79000, 'Hành trình theo đuổi vận mệnh của chàng chăn cừu Santiago.', 2),
('Đắc Nhân Tâm', 'Dale Carnegie', 86000, 'Nghệ thuật thu phục lòng người kinh điển.', 3),
('Sách chưa phân loại', 'Tác giả ẩn danh', 50000, 'Dùng để test chức năng LEFT JOIN khi category_id bị NULL.', NULL);
TRUNCATE TABLE books;
INSERT INTO books (title, author, price, description, category_id) VALUES 
('Lập trình Web với Node.js & Express', 'Nguyễn Văn A', 150000, 'Giáo trình thực hành xây dựng ứng dụng web Fullstack.', 1),
('Nhà Giả Kim', 'Paulo Coelho', 79000, 'Hành trình theo đuổi vận mệnh của chàng chăn cừu Santiago.', 2),
('Đắc Nhân Tâm', 'Dale Carnegie', 86000, 'Nghệ thuật thu phục lòng người kinh điển.', 3),
('Sách chưa phân loại', 'Tác giả ẩn danh', 50000, 'Dùng để test chức năng LEFT JOIN khi category_id bị NULL.', NULL);
USE bookstore_db;
ALTER TABLE books ADD COLUMN stock INT NOT NULL DEFAULT 10;
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('customer', 'admin') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
USE bookstore_db;

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    shipping_address TEXT NOT NULL,
    total_amount DECIMAL(12, 2) NOT NULL,
    status ENUM('pending', 'confirmed', 'shipping', 'completed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    book_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
USE bookstore_db;

ALTER TABLE books
ADD COLUMN image_url VARCHAR(255) DEFAULT NULL AFTER description;
UPDATE books SET image_url = '/img/dac-nhan-tam.jpg' WHERE id = 3;
USE bookstore_db;

SELECT * FROM categories ORDER BY name, id;

SELECT books.id AS book_id, books.title, books.category_id, categories.name AS category_name
FROM books
LEFT JOIN categories ON books.category_id = categories.id;
UPDATE books SET category_id = 2 WHERE category_id = 7;
DELETE FROM categories WHERE id IN (6, 7);
USE bookstore_db;

ALTER TABLE orders
ADD COLUMN payment_method ENUM('cod', 'bank_transfer') NOT NULL DEFAULT 'cod' AFTER total_amount;
USE bookstore_db;

ALTER TABLE orders
ADD COLUMN payment_status ENUM('unpaid', 'waiting_confirm', 'paid') NOT NULL DEFAULT 'unpaid' AFTER payment_method;