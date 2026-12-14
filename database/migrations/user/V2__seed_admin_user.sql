-- V2__seed_admin_user.sql
-- Native PostgreSQL pgcrypto crypt with Blowfish (BCrypt)

SET client_encoding = 'UTF8';

-- 1. Seed Admin User (Password: Admin@123456)
INSERT INTO users (id, email, password, full_name, phone, address, status)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'admin@esupermarket.com',
    crypt('Admin@123456', gen_salt('bf', 10)),
    'System Administrator',
    '+84901234567',
    'Central Operations, Tech Park',
    'ACTIVE'
)
ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    phone = EXCLUDED.phone,
    address = EXCLUDED.address,
    status = EXCLUDED.status,
    updated_at = CURRENT_TIMESTAMP;

-- Seed Admin Roles
INSERT INTO user_roles (user_id, role)
VALUES
    ('00000000-0000-0000-0000-000000000001', 'ROLE_ADMIN'),
    ('00000000-0000-0000-0000-000000000001', 'ROLE_CUSTOMER')
ON CONFLICT (user_id, role) DO NOTHING;

-- 2. Seed Primary Customer (Password: Customer@123456)
INSERT INTO users (id, email, password, full_name, phone, address, status)
VALUES (
    '00000000-0000-0000-0000-000000000002',
    'nguyenthanhanhtp123@gmail.com',
    crypt('Customer@123456', gen_salt('bf', 10)),
    'Anh Nguyễn',
    '+84909876543',
    '456 Nguyễn Thị Minh Khai, Quận 3, TP.HCM',
    'ACTIVE'
)
ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    phone = EXCLUDED.phone,
    address = EXCLUDED.address,
    status = EXCLUDED.status,
    updated_at = CURRENT_TIMESTAMP;

-- Seed Customer Roles
INSERT INTO user_roles (user_id, role)
VALUES
    ('00000000-0000-0000-0000-000000000002', 'ROLE_CUSTOMER')
ON CONFLICT (user_id, role) DO NOTHING;

-- 3. Additional Local Dashboard Test Users (Staff & Customers across statuses)
INSERT INTO users (id, email, password, full_name, phone, address, status)
VALUES
    (
        '00000000-0000-0000-0000-000000000003',
        'operations@esupermarket.com',
        crypt('Admin@123456', gen_salt('bf', 10)),
        'Minh Trần',
        '+84908111222',
        'Kho Trung Tâm Bình Dương, KCN VSIP 1',
        'ACTIVE'
    ),
    (
        '00000000-0000-0000-0000-000000000004',
        'linh.pham@gmail.com',
        crypt('Customer@123456', gen_salt('bf', 10)),
        'Linh Phạm',
        '+84912345678',
        '72 Lê Thánh Tôn, Quận 1, TP.HCM',
        'ACTIVE'
    ),
    (
        '00000000-0000-0000-0000-000000000005',
        'khoa.le@gmail.com',
        crypt('Customer@123456', gen_salt('bf', 10)),
        'Khoa Lê',
        '+84938222333',
        '18 Hoàng Hoa Thám, Quận Tân Bình, TP.HCM',
        'INACTIVE'
    ),
    (
        '00000000-0000-0000-0000-000000000006',
        'tuan.vo@gmail.com',
        crypt('Customer@123456', gen_salt('bf', 10)),
        'Tuấn Võ',
        '+84977444555',
        '215 Cầu Giấy, Quận Cầu Giấy, Hà Nội',
        'LOCKED'
    )
ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    phone = EXCLUDED.phone,
    address = EXCLUDED.address,
    status = EXCLUDED.status,
    updated_at = CURRENT_TIMESTAMP;

INSERT INTO user_roles (user_id, role)
VALUES
    ('00000000-0000-0000-0000-000000000003', 'ROLE_ADMIN'),
    ('00000000-0000-0000-0000-000000000003', 'ROLE_CUSTOMER'),
    ('00000000-0000-0000-0000-000000000004', 'ROLE_CUSTOMER'),
    ('00000000-0000-0000-0000-000000000005', 'ROLE_CUSTOMER'),
    ('00000000-0000-0000-0000-000000000006', 'ROLE_CUSTOMER')
ON CONFLICT (user_id, role) DO NOTHING;
