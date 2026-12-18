INSERT INTO `m_rooms`
(
    `room_name`,
    `room_code`,
    `room_type`,
    `price`,
    `price_unit`,
    `capacity`,
    `capacity_label`,
    `image_path`,
    `image_alt`,
    `features`,
    `description`,
    `availability_status`,
    `created_by`,
    `updated_by`,
    `deleted_flg`
)
VALUES

-- 1. Royal AC Suite 101
(
    'Royal AC Suite 101',
    'AC-101',
    1,
    2500.00,
    'day',
    3,
    '3 Guests',
    'images/rooms/ac/room-ac-101.jpg',
    'Royal AC Suite 101',
    '["King Size Bed","Attached Bathroom","Smart TV","Intercom"]',
    'Royal AC suite with king size bed, attached bathroom, smart TV and intercom.',
    1,
    'admin',
    NULL,
    0
),

-- 2. Deluxe AC Room 102
(
    'Deluxe AC Room 102',
    'AC-102',
    1,
    2200.00,
    'day',
    2,
    '2 Guests',
    'images/rooms/ac/room-ac-102.jpg',
    'Deluxe AC Room 102',
    '["Queen Size Bed","AC & Air Circulator","Wardrobe","Hot Water"]',
    'Deluxe AC room with queen size bed, wardrobe and hot water.',
    1,
    'admin',
    NULL,
    0
),

-- 3. Premium AC Room 103
(
    'Premium AC Room 103',
    'AC-103',
    1,
    2200.00,
    'day',
    2,
    '2 Guests',
    'images/rooms/ac/room-ac-103.jpg',
    'Premium AC Room 103',
    '["Attached Modern Bath","AC","Free Wi-Fi","Room Service"]',
    'Premium AC room with modern attached bathroom, Wi-Fi and room service.',
    1,
    'admin',
    NULL,
    0
),

-- 4. Executive AC Room 104
(
    'Executive AC Room 104',
    'AC-104',
    1,
    2000.00,
    'day',
    2,
    '2 Guests',
    'images/rooms/ac/room-ac-104.jpg',
    'Executive AC Room 104',
    '["Comfortable Bedding","AC","Power Backup","Table & Chair"]',
    'Executive AC room with comfortable bedding and power backup.',
    1,
    'admin',
    NULL,
    0
),

-- 5. Comfort AC Room 105
(
    'Comfort AC Room 105',
    'AC-105',
    1,
    2000.00,
    'day',
    2,
    '2 Guests',
    'images/rooms/ac/room-ac-105.jpg',
    'Comfort AC Room 105',
    '["Air Conditioned","Clean Linens","Sanitized Daily","Intercom"]',
    'Comfortable air-conditioned room with clean linens and daily sanitization.',
    1,
    'admin',
    NULL,
    0
),

-- 6. Standard Non-AC Room 201
(
    'Standard Non-AC Room 201',
    'NON-AC-201',
    2,
    1200.00,
    'day',
    2,
    '2 Guests',
    'images/rooms/non-ac/room-non-ac-201.jpg',
    'Standard Non-AC Room 201',
    '["Spacious Ventilation","Attached Bathroom","Table","Fan"]',
    'Standard non-AC room with ventilation, attached bathroom, table and fan.',
    1,
    'admin',
    NULL,
    0
),

-- 7. Standard Non-AC Room 202
(
    'Standard Non-AC Room 202',
    'NON-AC-202',
    2,
    1200.00,
    'day',
    2,
    '2 Guests',
    'images/rooms/non-ac/room-non-ac-202.jpg',
    'Standard Non-AC Room 202',
    '["Twin Beds","Natural Lighting","Wardrobe","Clean Washroom"]',
    'Standard non-AC room with twin beds, natural lighting and wardrobe.',
    1,
    'admin',
    NULL,
    0
),

-- 8. Economy Non-AC Room 203
(
    'Economy Non-AC Room 203',
    'NON-AC-203',
    2,
    1000.00,
    'day',
    2,
    '2 Guests',
    'images/rooms/non-ac/room-non-ac-203.jpg',
    'Economy Non-AC Room 203',
    '["Comfortable Beds","Ceiling Fan","Daily Housekeeping","Power Backup"]',
    'Economy non-AC room with comfortable beds and daily housekeeping.',
    1,
    'admin',
    NULL,
    0
),

-- 9. Economy Non-AC Room 204
(
    'Economy Non-AC Room 204',
    'NON-AC-204',
    2,
    1000.00,
    'day',
    2,
    '2 Guests',
    'images/rooms/non-ac/room-non-ac-204.jpg',
    'Economy Non-AC Room 204',
    '["Peaceful Ambiance","Attached Bathroom","Writing Desk","Chairs"]',
    'Economy non-AC room with attached bathroom, writing desk and chairs.',
    1,
    'admin',
    NULL,
    0
),

-- 10. Budget Non-AC Room 205
(
    'Budget Non-AC Room 205',
    'NON-AC-205',
    2,
    900.00,
    'day',
    2,
    '2 Guests',
    'images/rooms/non-ac/room-non-ac-205.jpg',
    'Budget Non-AC Room 205',
    '["Clean & Tidy","Essential Furnishing","Secure Lock","Good Ventilation"]',
    'Budget non-AC room with essential furnishings and good ventilation.',
    1,
    'admin',
    NULL,
    0
);