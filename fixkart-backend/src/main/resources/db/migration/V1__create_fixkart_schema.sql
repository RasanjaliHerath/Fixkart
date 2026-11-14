CREATE TABLE users (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, full_name VARCHAR(120) NOT NULL, email VARCHAR(190) NOT NULL,
 phone VARCHAR(32), password_hash VARCHAR(100) NOT NULL, user_role VARCHAR(16) NOT NULL DEFAULT 'CUSTOMER',
 enabled BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), CONSTRAINT uk_users_email UNIQUE(email),
 CONSTRAINT chk_users_role CHECK (user_role IN ('CUSTOMER','ADMIN'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE categories (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, name VARCHAR(100) NOT NULL, slug VARCHAR(120) NOT NULL UNIQUE,
 description VARCHAR(500), active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE products (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, name VARCHAR(180) NOT NULL, slug VARCHAR(200) NOT NULL UNIQUE, sku VARCHAR(80) NOT NULL UNIQUE,
 description TEXT, price DECIMAL(12,2) NOT NULL, original_price DECIMAL(12,2), stock INT NOT NULL DEFAULT 0,
 brand VARCHAR(100) NOT NULL, category_id BIGINT NOT NULL, image_url VARCHAR(1000), featured BOOLEAN NOT NULL DEFAULT FALSE,
 best_seller BOOLEAN NOT NULL DEFAULT FALSE, universal_compatibility BOOLEAN NOT NULL DEFAULT FALSE, active BOOLEAN NOT NULL DEFAULT TRUE,
 version BIGINT NOT NULL DEFAULT 0, created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 CONSTRAINT fk_products_category FOREIGN KEY(category_id) REFERENCES categories(id),
 CONSTRAINT chk_products_price CHECK(price >= 0), CONSTRAINT chk_products_stock CHECK(stock >= 0),
 CONSTRAINT chk_products_original_price CHECK(original_price IS NULL OR original_price >= price),
 INDEX idx_products_category(category_id), INDEX idx_products_brand(brand), INDEX idx_products_active(active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE product_images (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, product_id BIGINT NOT NULL, image_url VARCHAR(1000) NOT NULL, sort_order INT NOT NULL DEFAULT 0,
 CONSTRAINT fk_product_images_product FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE, INDEX idx_product_images_order(product_id,sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE device_models (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, brand VARCHAR(80) NOT NULL, model VARCHAR(120) NOT NULL, slug VARCHAR(220) NOT NULL UNIQUE,
 active BOOLEAN NOT NULL DEFAULT TRUE, CONSTRAINT uk_device_brand_model UNIQUE(brand,model)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE product_compatibilities (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, product_id BIGINT NOT NULL, device_model_id BIGINT NOT NULL,
 CONSTRAINT fk_compat_product FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE,
 CONSTRAINT fk_compat_device FOREIGN KEY(device_model_id) REFERENCES device_models(id), CONSTRAINT uk_product_device UNIQUE(product_id,device_model_id),
 INDEX idx_compat_device(device_model_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE customer_addresses (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, user_id BIGINT NOT NULL, label VARCHAR(50) NOT NULL, recipient_name VARCHAR(120) NOT NULL,
 phone VARCHAR(32) NOT NULL, address_line1 VARCHAR(220) NOT NULL, address_line2 VARCHAR(220), city VARCHAR(100) NOT NULL,
 district VARCHAR(100) NOT NULL, postal_code VARCHAR(20), is_default BOOLEAN NOT NULL DEFAULT FALSE,
 CONSTRAINT fk_addresses_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE, INDEX idx_addresses_user(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE customer_orders (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, reference VARCHAR(40) NOT NULL UNIQUE, customer_id BIGINT NOT NULL,
 status VARCHAR(30) NOT NULL, subtotal DECIMAL(12,2) NOT NULL, discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
 delivery_fee DECIMAL(12,2) NOT NULL, total DECIMAL(12,2) NOT NULL, payment_method VARCHAR(30) NOT NULL DEFAULT 'CASH_ON_DELIVERY',
 payment_status VARCHAR(20) NOT NULL DEFAULT 'PENDING', idempotency_key VARCHAR(100) NOT NULL,
 shipping_recipient_name VARCHAR(120), shipping_phone VARCHAR(32), shipping_address_line1 VARCHAR(220), shipping_address_line2 VARCHAR(220),
 shipping_city VARCHAR(100), shipping_district VARCHAR(100), shipping_postal_code VARCHAR(20),
 created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 CONSTRAINT fk_orders_customer FOREIGN KEY(customer_id) REFERENCES users(id),
 CONSTRAINT uk_order_idempotency UNIQUE(customer_id,idempotency_key), INDEX idx_orders_customer_created(customer_id,created_at),
 CONSTRAINT chk_orders_total CHECK(total >= 0), CONSTRAINT chk_orders_payment CHECK(payment_status IN ('PENDING','PAID','FAILED','REFUNDED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE order_items (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, order_id BIGINT NOT NULL, product_id BIGINT NOT NULL, product_name_snapshot VARCHAR(180) NOT NULL,
 sku_snapshot VARCHAR(80) NOT NULL, quantity INT NOT NULL, unit_price DECIMAL(12,2) NOT NULL, discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
 line_total DECIMAL(12,2) NOT NULL, CONSTRAINT fk_order_items_order FOREIGN KEY(order_id) REFERENCES customer_orders(id),
 CONSTRAINT fk_order_items_product FOREIGN KEY(product_id) REFERENCES products(id), CONSTRAINT chk_order_item_quantity CHECK(quantity > 0), INDEX idx_order_items_product(product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE order_status_history (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, order_id BIGINT NOT NULL, previous_status VARCHAR(30), new_status VARCHAR(30) NOT NULL,
 changed_by BIGINT, note VARCHAR(300), created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 CONSTRAINT fk_order_history_order FOREIGN KEY(order_id) REFERENCES customer_orders(id) ON DELETE CASCADE,
 CONSTRAINT fk_order_history_user FOREIGN KEY(changed_by) REFERENCES users(id), INDEX idx_order_history_order_time(order_id,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE repair_services (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, name VARCHAR(140) NOT NULL, slug VARCHAR(160) NOT NULL UNIQUE, description VARCHAR(800), active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE repair_bookings (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, reference VARCHAR(40) NOT NULL UNIQUE, customer_id BIGINT NOT NULL, customer_name VARCHAR(120) NOT NULL,
 email VARCHAR(190) NOT NULL, phone VARCHAR(32) NOT NULL, device_brand VARCHAR(80) NOT NULL, device_model VARCHAR(120) NOT NULL,
 repair_service_id BIGINT NOT NULL, problem_description TEXT NOT NULL, preferred_date DATE NOT NULL, preferred_time TIME NOT NULL,
 status VARCHAR(32) NOT NULL DEFAULT 'REQUEST_SUBMITTED', notes TEXT, created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), CONSTRAINT fk_repairs_customer FOREIGN KEY(customer_id) REFERENCES users(id),
 CONSTRAINT fk_repairs_service FOREIGN KEY(repair_service_id) REFERENCES repair_services(id), INDEX idx_repairs_customer_created(customer_id,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE repair_status_history (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, booking_id BIGINT NOT NULL, previous_status VARCHAR(32), new_status VARCHAR(32) NOT NULL,
 changed_by BIGINT, note VARCHAR(300), created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 CONSTRAINT fk_repair_history_booking FOREIGN KEY(booking_id) REFERENCES repair_bookings(id) ON DELETE CASCADE,
 CONSTRAINT fk_repair_history_user FOREIGN KEY(changed_by) REFERENCES users(id), INDEX idx_repair_history_booking_time(booking_id,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE offers (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, title VARCHAR(160) NOT NULL, description VARCHAR(1000), type VARCHAR(20) NOT NULL,
 discount_type VARCHAR(20) NOT NULL, discount_value DECIMAL(12,2) NOT NULL, start_date TIMESTAMP(6) NOT NULL,
 end_date TIMESTAMP(6) NOT NULL, active BOOLEAN NOT NULL DEFAULT FALSE, repair_service_id BIGINT,
 created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 CONSTRAINT fk_offer_repair_service FOREIGN KEY(repair_service_id) REFERENCES repair_services(id), INDEX idx_offers_active_dates(active,start_date,end_date),
 CONSTRAINT chk_offer_dates CHECK(end_date > start_date), CONSTRAINT chk_offer_discount CHECK(discount_value > 0),
 CONSTRAINT chk_offer_type CHECK(type IN ('PRODUCT','CATEGORY','BUNDLE','REPAIR')),
 CONSTRAINT chk_offer_discount_type CHECK(discount_type IN ('PERCENTAGE','FIXED_AMOUNT'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE offer_eligible_products (
 offer_id BIGINT NOT NULL, product_id BIGINT NOT NULL, PRIMARY KEY(offer_id,product_id),
 CONSTRAINT fk_offer_products_offer FOREIGN KEY(offer_id) REFERENCES offers(id) ON DELETE CASCADE,
 CONSTRAINT fk_offer_products_product FOREIGN KEY(product_id) REFERENCES products(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE offer_bundle_components (
 offer_id BIGINT NOT NULL, product_id BIGINT NOT NULL, PRIMARY KEY(offer_id,product_id),
 CONSTRAINT fk_bundle_offer FOREIGN KEY(offer_id) REFERENCES offers(id) ON DELETE CASCADE,
 CONSTRAINT fk_bundle_product FOREIGN KEY(product_id) REFERENCES products(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE wishlist_items (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, user_id BIGINT NOT NULL, product_id BIGINT NOT NULL, created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 CONSTRAINT fk_wishlist_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_wishlist_product FOREIGN KEY(product_id) REFERENCES products(id), CONSTRAINT uk_wishlist_user_product UNIQUE(user_id,product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE inventory_movements (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, product_id BIGINT NOT NULL, change_quantity INT NOT NULL, reason VARCHAR(300) NOT NULL,
 performed_by BIGINT NOT NULL, created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 CONSTRAINT fk_inventory_product FOREIGN KEY(product_id) REFERENCES products(id), CONSTRAINT fk_inventory_user FOREIGN KEY(performed_by) REFERENCES users(id),
 INDEX idx_inventory_product_time(product_id,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
