CREATE TABLE `m_rooms` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `room_name` VARCHAR(150) NOT NULL,
    `room_code` VARCHAR(50) NOT NULL,
    `room_type` INT(11) NOT NULL COMMENT '1=AC, 2=Non-AC',
    `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `price_unit` VARCHAR(30) NOT NULL DEFAULT 'day',
    `capacity` INT(11) NOT NULL DEFAULT 2,
    `capacity_label` VARCHAR(100) DEFAULT NULL,
    `image_path` VARCHAR(500) DEFAULT NULL,
    `image_alt` VARCHAR(255) DEFAULT NULL,
    `features` JSON DEFAULT NULL,
    `description` TEXT DEFAULT NULL,
    `availability_status` INT(11) NOT NULL DEFAULT 1 COMMENT '1=Available, 2=Occupied, 3=Maintenance, 4=Inactive',
    `created_by` VARCHAR(150) NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_by` VARCHAR(150) DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted_flg` INT(11) NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_m_rooms_room_code` (`room_code`),
    KEY `idx_m_rooms_room_type` (`room_type`),
    KEY `idx_m_rooms_deleted_flg` (`deleted_flg`),
    KEY `idx_m_rooms_availability_status` (`availability_status`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;