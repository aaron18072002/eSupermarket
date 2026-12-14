-- ==============================================================================
-- V2__seed_sample_inventories.sql
-- eSupermarket Warehouse Stock Seed Data (IN_STOCK, LOW_STOCK, OUT_OF_STOCK)
-- Leaves 3 catalog products (d000...22, d000...23, d000...24) untracked to test "+ Register Stock"
-- ==============================================================================

SET client_encoding = 'UTF8';

INSERT INTO inventories (
    id,
    product_id,
    product_sku,
    product_name,
    warehouse_location,
    quantity_available,
    quantity_reserved,
    safety_stock_level,
    created_at,
    updated_at
) VALUES
    (
        '30000000-0000-0000-0000-000000000001',
        'd0000000-0000-0000-0000-000000000001',
        'TIV-SAM-55DU77',
        'Smart Tivi Samsung Crystal UHD 4K 55 inch UA55DU7700',
        'Kho Trung Tâm HCM - Kệ A1',
        28,
        3,
        10,
        CURRENT_TIMESTAMP - INTERVAL '14 days',
        CURRENT_TIMESTAMP - INTERVAL '1 hour'
    ),
    (
        '30000000-0000-0000-0000-000000000002',
        'd0000000-0000-0000-0000-000000000002',
        'TIV-SON-65X77L',
        'Google Tivi Sony 4K 65 inch KD-65X77L',
        'Kho Trung Tâm HCM - Kệ A2',
        16,
        2,
        8,
        CURRENT_TIMESTAMP - INTERVAL '14 days',
        CURRENT_TIMESTAMP - INTERVAL '2 hours'
    ),
    (
        '30000000-0000-0000-0000-000000000003',
        'd0000000-0000-0000-0000-000000000003',
        'TIV-LG-55C3P',
        'Smart Tivi OLED LG 4K 55 inch 55C3PSA',
        'Kho Trung Tâm HCM - Kệ A3',
        3,
        1,
        6,
        CURRENT_TIMESTAMP - INTERVAL '12 days',
        CURRENT_TIMESTAMP - INTERVAL '3 hours'
    ),
    (
        '30000000-0000-0000-0000-000000000004',
        'd0000000-0000-0000-0000-000000000004',
        'LOA-SAM-HWC450',
        'Loa thanh Soundbar Samsung HW-C450 300W 2.1 Kênh',
        'Kho Trung Tâm HCM - Kệ A4',
        4,
        1,
        8,
        CURRENT_TIMESTAMP - INTERVAL '12 days',
        CURRENT_TIMESTAMP - INTERVAL '4 hours'
    ),
    (
        '30000000-0000-0000-0000-000000000005',
        'd0000000-0000-0000-0000-000000000005',
        'REF-PAN-322BC',
        'Tủ lạnh Panasonic Inverter 322 lít NR-BC360WKVN Ngăn Đông Mềm',
        'Kho Lạnh Bình Dương - Khu B1',
        22,
        2,
        8,
        CURRENT_TIMESTAMP - INTERVAL '11 days',
        CURRENT_TIMESTAMP - INTERVAL '5 hours'
    ),
    (
        '30000000-0000-0000-0000-000000000006',
        'd0000000-0000-0000-0000-000000000006',
        'REF-SAM-647SBS',
        'Tủ lạnh Samsung Inverter Side By Side 647 lít RS62R5001M9',
        'Kho Lạnh Bình Dương - Khu B2',
        12,
        1,
        5,
        CURRENT_TIMESTAMP - INTERVAL '11 days',
        CURRENT_TIMESTAMP - INTERVAL '6 hours'
    ),
    (
        '30000000-0000-0000-0000-000000000007',
        'd0000000-0000-0000-0000-000000000007',
        'REF-SAN-208T',
        'Tủ đông Sanaky 208 lít VH-2599A2KD Mặt Kính Cường Lực',
        'Kho Lạnh Bình Dương - Khu B3',
        0,
        0,
        6,
        CURRENT_TIMESTAMP - INTERVAL '10 days',
        CURRENT_TIMESTAMP - INTERVAL '30 minutes'
    ),
    (
        '30000000-0000-0000-0000-000000000008',
        'd0000000-0000-0000-0000-000000000008',
        'WSH-LG-09FV14',
        'Máy giặt LG Inverter 9 kg FV1409S4W Cửa Ngang AI DD',
        'Kho Gia Dụng Thủ Đức - Khu C1',
        34,
        4,
        10,
        CURRENT_TIMESTAMP - INTERVAL '10 days',
        CURRENT_TIMESTAMP - INTERVAL '8 hours'
    ),
    (
        '30000000-0000-0000-0000-000000000009',
        'd0000000-0000-0000-0000-000000000009',
        'WSH-TOS-82AW',
        'Máy giặt Toshiba 8.2 kg AW-F920LV WB Cửa Trên',
        'Kho Gia Dụng Thủ Đức - Khu C2',
        25,
        2,
        10,
        CURRENT_TIMESTAMP - INTERVAL '9 days',
        CURRENT_TIMESTAMP - INTERVAL '10 hours'
    ),
    (
        '30000000-0000-0000-0000-000000000010',
        'd0000000-0000-0000-0000-000000000010',
        'DRY-ELE-85EDV',
        'Máy sấy thông hơi Electrolux 8.5 kg EDV854J3WB Cảm Biến Thông Minh',
        'Kho Gia Dụng Thủ Đức - Khu C3',
        0,
        0,
        5,
        CURRENT_TIMESTAMP - INTERVAL '9 days',
        CURRENT_TIMESTAMP - INTERVAL '45 minutes'
    ),
    (
        '30000000-0000-0000-0000-000000000011',
        'd0000000-0000-0000-0000-000000000011',
        'AC-DAI-10ATKF',
        'Máy lạnh Daikin Inverter 1 HP ATKF25XVMV Lọc Bụi Mịn PM2.5',
        'Kho Điện Lạnh Hà Nội - Khu D1',
        5,
        2,
        10,
        CURRENT_TIMESTAMP - INTERVAL '8 days',
        CURRENT_TIMESTAMP - INTERVAL '20 minutes'
    ),
    (
        '30000000-0000-0000-0000-000000000012',
        'd0000000-0000-0000-0000-000000000012',
        'AC-PAN-15XPU',
        'Máy lạnh Panasonic Inverter 1.5 HP CU/CS-XPU12XKH-8 Nanoe-G',
        'Kho Điện Lạnh Hà Nội - Khu D2',
        19,
        2,
        8,
        CURRENT_TIMESTAMP - INTERVAL '8 days',
        CURRENT_TIMESTAMP - INTERVAL '1 day'
    ),
    (
        '30000000-0000-0000-0000-000000000013',
        'd0000000-0000-0000-0000-000000000013',
        'KTC-SUN-18SHD',
        'Nồi cơm điện tử Sunhouse 1.8 lít SHD8909 Lòng Nồi Chống Dính',
        'Kho Gia Dụng Nhỏ HCM - Kệ E1',
        60,
        5,
        15,
        CURRENT_TIMESTAMP - INTERVAL '7 days',
        CURRENT_TIMESTAMP - INTERVAL '1 day'
    ),
    (
        '30000000-0000-0000-0000-000000000014',
        'd0000000-0000-0000-0000-000000000014',
        'KTC-PHI-41HD9',
        'Nồi chiên không dầu Philips HD9200/90 4.1 lít Rapid Air',
        'Kho Gia Dụng Nhỏ HCM - Kệ E2',
        38,
        3,
        12,
        CURRENT_TIMESTAMP - INTERVAL '7 days',
        CURRENT_TIMESTAMP - INTERVAL '1 day'
    ),
    (
        '30000000-0000-0000-0000-000000000015',
        'd0000000-0000-0000-0000-000000000015',
        'KTC-KAN-KG498',
        'Bếp từ đôi Kangaroo KG498N 3100W Mặt Kính Crystal Chịu Nhiệt',
        'Kho Gia Dụng Nhỏ HCM - Kệ E3',
        21,
        1,
        8,
        CURRENT_TIMESTAMP - INTERVAL '6 days',
        CURRENT_TIMESTAMP - INTERVAL '2 days'
    ),
    (
        '30000000-0000-0000-0000-000000000016',
        'd0000000-0000-0000-0000-000000000016',
        'KTC-PHI-15HD9',
        'Bình đun siêu tốc Philips 1.5 lít HD9306 Thép Không Gỉ 304',
        'Kho Gia Dụng Nhỏ HCM - Kệ E4',
        75,
        4,
        20,
        CURRENT_TIMESTAMP - INTERVAL '6 days',
        CURRENT_TIMESTAMP - INTERVAL '2 days'
    ),
    (
        '30000000-0000-0000-0000-000000000017',
        'd0000000-0000-0000-0000-000000000017',
        'WTR-KAN-KG10A',
        'Máy lọc nước RO Kangaroo KG10A3 10 lõi Nóng Nguội Lạnh',
        'Kho Lọc Nước Bình Dương - Khu F1',
        6,
        1,
        10,
        CURRENT_TIMESTAMP - INTERVAL '5 days',
        CURRENT_TIMESTAMP - INTERVAL '15 minutes'
    ),
    (
        '30000000-0000-0000-0000-000000000018',
        'd0000000-0000-0000-0000-000000000018',
        'FAN-SUN-SHD77',
        'Quạt điều hòa Sunhouse SHD7727 150W Bình Chứa 40 Lít',
        'Kho Gia Dụng Thủ Đức - Khu F2',
        29,
        2,
        10,
        CURRENT_TIMESTAMP - INTERVAL '5 days',
        CURRENT_TIMESTAMP - INTERVAL '3 days'
    ),
    (
        '30000000-0000-0000-0000-000000000019',
        'd0000000-0000-0000-0000-000000000019',
        'PHO-APP-15P128',
        'iPhone 15 Pro 128GB Khung Titan Tự Nhiên',
        'Kho Công Nghệ Quận 1 - Tủ An Ninh 01',
        3,
        2,
        8,
        CURRENT_TIMESTAMP - INTERVAL '4 days',
        CURRENT_TIMESTAMP - INTERVAL '10 minutes'
    ),
    (
        '30000000-0000-0000-0000-000000000020',
        'd0000000-0000-0000-0000-000000000020',
        'LAP-ASU-X1504',
        'Laptop Asus Vivobook 15 X1504ZA i3 1215U/8GB/512GB/15.6"FHD',
        'Kho Công Nghệ Quận 1 - Tủ An Ninh 02',
        18,
        1,
        8,
        CURRENT_TIMESTAMP - INTERVAL '4 days',
        CURRENT_TIMESTAMP - INTERVAL '3 days'
    ),
    (
        '30000000-0000-0000-0000-000000000021',
        'd0000000-0000-0000-0000-000000000021',
        'AC-CAS-09GC35',
        'Máy lạnh Casper Inverter 1 HP GC-09IS35 Làm Lạnh Nhanh Turbo',
        'Kho Điện Lạnh Hà Nội - Khu D3',
        32,
        0,
        10,
        CURRENT_TIMESTAMP - INTERVAL '2 days',
        CURRENT_TIMESTAMP - INTERVAL '2 days'
    )
ON CONFLICT (product_sku) DO UPDATE SET
    product_id = EXCLUDED.product_id,
    product_name = EXCLUDED.product_name,
    warehouse_location = EXCLUDED.warehouse_location,
    quantity_available = EXCLUDED.quantity_available,
    quantity_reserved = EXCLUDED.quantity_reserved,
    safety_stock_level = EXCLUDED.safety_stock_level,
    updated_at = CURRENT_TIMESTAMP;
