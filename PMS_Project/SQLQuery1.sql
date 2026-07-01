
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'pms_pharmacy_db')
BEGIN
    CREATE DATABASE pms_pharmacy_db;
END
GO
USE pms_pharmacy_db;
GO

IF OBJECT_ID('consultation_messages', 'U') IS NOT NULL DROP TABLE consultation_messages;
IF OBJECT_ID('consultation_sessions', 'U') IS NOT NULL DROP TABLE consultation_sessions;
IF OBJECT_ID('order_items', 'U') IS NOT NULL DROP TABLE order_items;
IF OBJECT_ID('orders', 'U') IS NOT NULL DROP TABLE orders;
IF OBJECT_ID('cart_items', 'U') IS NOT NULL DROP TABLE cart_items;
IF OBJECT_ID('cart', 'U') IS NOT NULL DROP TABLE cart;
IF OBJECT_ID('products', 'U') IS NOT NULL DROP TABLE products;
IF OBJECT_ID('users', 'U') IS NOT NULL DROP TABLE users;
IF OBJECT_ID('categories', 'U') IS NOT NULL DROP TABLE categories;
GO

-- . Tạo bảng Categories
CREATE TABLE categories (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    icon_name VARCHAR(50), 
    color_class VARCHAR(50) 
);

-- . Tạo bảng Users
CREATE TABLE users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name NVARCHAR(100),
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    address NVARCHAR(MAX),
    role VARCHAR(20) DEFAULT 'CUSTOMER',
    status VARCHAR(20) DEFAULT 'ACTIVE', 
    created_at DATETIME DEFAULT GETDATE(),
    CONSTRAINT chk_user_role CHECK (role IN ('CUSTOMER', 'PHARMACIST', 'ADMIN'))
);

-- . Tạo bảng Products (Đã thêm cột sub_category)
CREATE TABLE products (
    id INT IDENTITY(1,1) PRIMARY KEY,
    category_id INT NULL,
    name NVARCHAR(255) NOT NULL,
    sub_category NVARCHAR(100), 
    price DECIMAL(15, 2) NOT NULL,
    discount_price DECIMAL(15, 2),
    unit NVARCHAR(50), 
    image_url VARCHAR(255),
    is_flash_sale BIT DEFAULT 0, 
    is_best_seller BIT DEFAULT 0,
    stock_quantity INT DEFAULT 0,
    flash_sale_start DATETIME NULL, 
    flash_sale_end DATETIME NULL,   
    created_at DATETIME DEFAULT GETDATE(),
    CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- . Các bảng Cart, Orders và Consultation
CREATE TABLE cart (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),
    CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE cart_items (
    id INT IDENTITY(1,1) PRIMARY KEY,
    cart_id INT,
    product_id INT,
    quantity INT NOT NULL DEFAULT 1,
    CONSTRAINT fk_cart_item_cart FOREIGN KEY (cart_id) REFERENCES cart(id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_item_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE orders (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NULL,
    full_name NVARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    shipping_address NVARCHAR(MAX) NOT NULL,
    note NVARCHAR(MAX) NULL,
    total_amount DECIMAL(15, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    payment_method NVARCHAR(50),
    order_date DATETIME DEFAULT GETDATE(),
    CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_order_status CHECK (status IN ('PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELLED'))
);

CREATE TABLE order_items (
    id INT IDENTITY(1,1) PRIMARY KEY,
    order_id INT,
    product_id INT,
    quantity INT NOT NULL,
    price_at_purchase DECIMAL(15, 2) NOT NULL,
    CONSTRAINT fk_order_item_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_order_item_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE consultation_sessions (
    id INT IDENTITY(1,1) PRIMARY KEY,
    customer_name NVARCHAR(100) NOT NULL DEFAULT N'Khách vãng lai',
    pharmacist_id INT NULL,
    status VARCHAR(50) DEFAULT 'CHAT_WITH_AI',
    created_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE consultation_messages (
    id INT IDENTITY(1,1) PRIMARY KEY,
    session_id INT NOT NULL,
    sender VARCHAR(50) NOT NULL,
    message NVARCHAR(MAX) NOT NULL,
    created_at DATETIME DEFAULT GETDATE(),
    CONSTRAINT fk_msg_session FOREIGN KEY (session_id) REFERENCES consultation_sessions(id) ON DELETE CASCADE
);
GO

-- . Chèn dữ liệu mẫu
SET IDENTITY_INSERT categories ON;
INSERT INTO categories (id, name, slug, icon_name, color_class) VALUES 
(1, N'Thuốc', 'thuoc', 'MedicineBoxOutlined', 'text-blue-500'),
(2, N'TP chức năng', 'thuc-pham-chuc-nang', 'ExperimentOutlined', 'text-green-500'),
(3, N'Dược mỹ phẩm', 'duoc-my-pham', 'SkinOutlined', 'text-pink-400'),
(4, N'Thiết bị y tế', 'thiet-bi-y-te', 'SafetyOutlined', 'text-blue-400'),
(5, N'Chăm sóc cá nhân', 'cham-soc-ca-nhan', 'SmileOutlined', 'text-orange-400'),
(6, N'Mẹ & Bé', 'me-va-be', 'HeartOutlined', 'text-red-400'),
(7, N'Góc sức khỏe', 'nhan-hang', 'GlobalOutlined', 'text-teal-500');
SET IDENTITY_INSERT categories OFF;
GO
-- Cập nhật bảng products để thêm các thông tin chi tiết
ALTER TABLE products ADD 
    brand NVARCHAR(100),
    origin NVARCHAR(100),
    packaging NVARCHAR(100),
    expiry NVARCHAR(50),
    description NVARCHAR(MAX),
    rating DECIMAL(3, 1) DEFAULT 4.5;
GO

INSERT INTO users (username, password, full_name, email, role, status) VALUES 
('admin_pms', 'password123', N'Nguyễn Hoàng Anh Khoa', 'khoa@pms.com', 'ADMIN', 'ACTIVE'),
('customer01', 'password123', N'Dũng Khách Hàng', 'dung@gmail.com', 'CUSTOMER', 'ACTIVE'),
('pharmacist01', 'password123', N'Dược sĩ Minh Trí', 'tri.minh@pms.com', 'PHARMACIST', 'ACTIVE');

-- Chèn dữ liệu sản phẩm mẫu có kèm sub_category
INSERT INTO products (category_id, name, sub_category, price, discount_price, unit, image_url, is_best_seller, stock_quantity) VALUES 
(1, N'Paracetamol 500mg', N'Thuốc hạ sốt', 120000.00, 79000.00, N'Hộp 30 viên', 'https://www.mccabespharmacy.com/cdn/shop/files/PfizerParacetamol500mgFilmCoatedTablets24Pack.jpg?v=1704467734&width=500', 1, 100),
(1, N'Panadol Extra', N'Thuốc hạ sốt', 45000.00, NULL, N'Vỉ 10 viên', 'https://cdn.upharma.vn/unsafe/3840x0/filters:quality(90)/san-pham/8463.png', 1, 100),
(1, N'Thuốc ho Prospan', N'Thuốc ho', 85000.00, 75000.00, N'Chai 100ml', 'https://cdn.nhathuoclongchau.com.vn/v1/static/00006137_prospan_100ml_9655_5c68_large_ad5603e714.jpg', 1, 150),
(1, N'Men tiêu hóa Enterogermina', N'Thuốc tiêu hóa', 150000.00, NULL, N'Hộp 20 ống', 'https://cdn.nhathuoclongchau.com.vn/unsafe/2560x0/filters:quality(90):format(webp)/DSC_04156_cd01a87261.png', 1, 300),
(2, N'Vitamin C Berocca', N'Vitamin & Khoáng chất', 250000.00, 189000.00, N'Tuýp 10 viên', 'https://www.berocca.com.vn/sites/g/files/vrxlpx27376/files/2025-08/thumb%202_0.png', 1, 100),
(2, N'Viên uống Dầu Cá Omega 3', N'Omega 3', 350000.00, 299000.00, N'Hộp 100 viên', 'https://cdn.famitaa.net/storage/uploads/noidung/omega-3-now-200-vien-vien-uong-dau-ca_00878.png', 1, 110),
(3, N'Kem chống nắng La Roche-Posay', N'Chống nắng', 495000.00, 435000.00, N'Tuýp 50ml', 'https://cdn.nhathuoclongchau.com.vn/v1/static/lrp_anthelios_uvmune_400_oil_gel_cream_ap_bottle_packshot_front_f43835fdee.png', 1, 100),
(4, N'Máy đo huyết áp Omron', N'Máy đo huyết áp', 1500000.00, 1200000.00, N'Bộ', 'https://cdn.nhathuoclongchau.com.vn/unsafe/2560x0/filters:quality(90):format(webp)/60836162e571302f69604_b4a0d8f19f.jpg', 1, 100);
GO
-- Chèn thêm dữ liệu mẫu cho đầy đủ các danh mục con
INSERT INTO products (category_id, name, sub_category, price, unit, image_url, stock_quantity) VALUES 
-- Danh mục 1: Thuốc
(1, N'Thuốc kháng sinh Amoxicillin', N'Thuốc kháng sinh', 150000.00, N'Hộp', 'https://cdn.tgdd.vn/Products/Images/10026/130845/amoxicillin-500mg-2.jpg', 100),
(1, N'Thuốc tim mạch Statin', N'Thuốc tim mạch', 250000.00, N'Hộp', 'https://cdn.upharma.vn/unsafe/3840x0/filters:quality(90)/san-pham/6723.png', 50),
(1, N'Thuốc nhỏ mắt V.Rohto', N'Thuốc nhỏ mắt', 60000.00, N'Chai', 'https://rohto.com.vn/images/2023/vrohto-cool-20230612.jpg', 200),

-- Danh mục 2: Thực phẩm chức năng
(2, N'Canxi D3', N'Canxi', 200000.00, N'Hộp', 'https://product.hstatic.net/1000398092/product/chrome_i9ibnafcpu_a85aacc49013458086142914b0826be3.png', 120),
(2, N'Collagen tươi', N'Collagen', 550000.00, N'Chai', 'https://sanhangchinhhang.vn/fUp/vien-collagen-tuoi-ammud-multi-vita-ampoule-vi-12-vien-han-quoc-anh-1.jpg', 40),
(2, N'Men vi sinh Probiotics', N'Probiotics', 320000.00, N'Hộp', 'https://img.lazcdn.com/g/p/c38ffb89ae40dfb7a2e76cc870c11094.jpg_720x720q80.jpg', 80),
(2, N'Viên tăng cường miễn dịch', N'Tăng cường miễn dịch', 280000.00, N'Hộp', 'https://nhathuocminhchau.com/thuoc-tang-cuong-mien-dich-broncho-vaxom-hop-10-vien', 90),

-- Danh mục 3: Dược mỹ phẩm
(3, N'Sữa rửa mặt Cerave', N'Sữa rửa mặt', 380000.00, N'Chai', 'https://cdn.nhathuoclongchau.com.vn/v1/static/DSC_00420_9eca1db0a1.jpg', 150),
(3, N'Kem dưỡng ẩm B5', N'Kem dưỡng ẩm', 350000.00, N'Tuýp', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkSEFTGTs5bsessU7UyvnD-d4hANFI3_XcHQ&s', 100),
(3, N'Tẩy tế bào chết hóa học', N'Tẩy tế bào chết', 290000.00, N'Chai', 'https://product.hstatic.net/1000360941/product/bha_paulas_choice_118_ml_09036dc8dbf04686ad62976449d0346f_master.jpg', 70),
(3, N'Serum Vitamin C', N'Serum', 450000.00, N'Chai', 'https://production-cdn.pharmacity.io/digital/1080x1080/plain/e-com/images/product/20250730095148-0-P21290_1.jpg?versionId=cD77kd6gnjHCyBiemW_nHFUZyaFsuNv8', 60),
(3, N'Kem mắt ngăn lão hóa', N'Kem mắt', 420000.00, N'Hũ', 'https://ohui.vn/wp-content/uploads/2022/01/PRIME-EYE-CREAM.jpg', 50),

-- Danh mục 4: Thiết bị y tế
(4, N'Máy đo đường huyết Accu-Chek', N'Máy đo đường huyết', 1300000.00, N'Bộ', 'https://www.moby.com.vn/data/bt6/may-do-duong-huyet-accu-chek-guide-1_1666021370.jpg', 30),
(4, N'Nhiệt kế điện tử', N'Nhiệt kế', 150000.00, N'Cái', 'https://product.hstatic.net/1000129301/product/2014-01-15t17-09-02nhiet-ke-dien-tu-frdl1_master.png', 200),
(4, N'Máy xông mũi họng Omron', N'Máy xông mũi họng', 950000.00, N'Bộ', 'https://bizweb.dktcdn.net/thumb/1024x1024/100/114/864/products/2950268ne-c801-jpeg.jpg?v=1537863122113', 25),
(4, N'Băng gạc y tế', N'Băng y tế', 20000.00, N'Gói', 'https://cdn.ready-market.com.tw/8cfbacc7/Templates/pic/bandage-new.jpg?v=467175aa', 500),

-- Danh mục 5: Chăm sóc cá nhân
(5, N'Kem đánh răng Sensodyne', N'Chăm sóc răng miệng', 65000.00, N'Tuýp', 'https://cdn.nhathuoclongchau.com.vn/unsafe/800x0/kem_danh_rang_sensodyne_bao_nhieu_loai_3_a6d0eb76a0.jpg', 300),
(5, N'Dầu gội thảo dược', N'Chăm sóc tóc', 180000.00, N'Chai', 'https://u-shop.vn/images/thumbs/0013452_dau-goi-clear-9-thao-duoc-co-truyen-630g_510.png', 150),
(5, N'Kem dưỡng da tay', N'Chăm sóc da tay', 120000.00, N'Tuýp', 'https://product.hstatic.net/1000006063/product/90_11ed494f138c428c980db345705102df_grande.jpg', 100),
(5, N'Lăn khử mùi', N'Lăn khử mùi', 90000.00, N'Chai', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOKTDLx57_4yPT5l_lbmoPkinmKmXZEW8WgQ&s', 200),
(5, N'Băng vệ sinh Diana', N'Băng vệ sinh', 35000.00, N'Gói', 'https://production-cdn.pharmacity.io/digital/1080x1080/plain/e-com/images/ecommerce/P08879_1.png', 500),
(5, N'Sữa tắm Lifebuoy', N'Sản phẩm tắm', 160000.00, N'Chai', 'https://cdn.upharma.vn/unsafe/3840x0/filters:quality(90)/san-pham/21679.png', 250),

-- Danh mục 6: Mẹ và Bé
(6, N'Sữa bầu Morinaga', N'Sữa mẹ bầu', 450000.00, N'Hộp', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSj2twHECKHv9TDVxY2n0oGIYuKlw23WAUzCA&s', 60),
(6, N'Vitamin cho bà bầu', N'Vitamin bà bầu', 350000.00, N'Hộp', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1RyZfp6-mBnN7Z2EL7BrTTy13SkwrFE70Kw&s', 80),
(6, N'Tã bỉm Bobby', N'Tã bỉm', 220000.00, N'Bịch', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSX-Mmhz-9IrOPwRtSJh_LtdAOmk9vhaQ_SOg&s', 400),
(6, N'Sữa tắm em bé Johnson', N'Sữa tắm em bé', 95000.00, N'Chai', 'https://images.ctfassets.net/ebvu2motcdb0/3e6R3GNiXwHBAsgwZ1qi9g/bfe390638d19c22dbf2f5e6b595528ca/jbaby-top-to-toe-baby-bath-500ml-front', 200),
(6, N'Thuốc hạ sốt cho bé', N'Thuốc cho bé', 70000.00, N'Chai', 'https://hapacol.vn/wp-content/uploads/2023/10/15-2.png', 150),

-- Danh mục 7: Góc sức khỏe
(7, N'Viên uống DHC', N'DHC', 250000.00, N'Gói', 'https://cdn.bestme.vn/images/bestme/vien-vitamin-c-dhc-1.jpg', 200),
(7, N'Dầu cá Blackmores', N'Blackmores', 650000.00, N'Hũ', 'https://production-cdn.pharmacity.io/digital/828x828/plain/e-com/images/ecommerce/20240716102710-0-P24634_1.jpg', 50);
GO
ALTER TABLE products ADD CONSTRAINT chk_price CHECK (price >= 0);
ALTER TABLE products ADD CONSTRAINT chk_stock CHECK (stock_quantity >= 0);
GO
CREATE INDEX IX_Products_Name ON products(name);
CREATE INDEX IX_Products_CategoryId ON products(category_id);
GO
SELECT 'Categories' AS [Table], COUNT(*) AS [Total Rows] FROM categories
UNION ALL
SELECT 'Users', COUNT(*) FROM users
UNION ALL
SELECT 'Products', COUNT(*) FROM products;
GO

 SELECT * FROM users;
 GO
 SELECT * FROM products;
 GO
 SELECT * FROM consultation_sessions;
 GO
SELECT * FROM consultation_messages;
GO
