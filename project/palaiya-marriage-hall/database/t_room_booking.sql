CREATE TABLE t_room_booking (
    id INT NOT NULL AUTO_INCREMENT,

    -- Booking identification
    booking_reference VARCHAR(30) NOT NULL UNIQUE,
    room_id INT NOT NULL,
    room_code VARCHAR(50) NOT NULL,
    customer_id VARCHAR(150) NOT NULL,

    -- Booking dates and guest count
    check_in TIMESTAMP NOT NULL,
    check_out TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    guest_count INT NOT NULL,

    -- Actual check-in/check-out details
    checked_in_at TIMESTAMP NULL,
    checked_out_at TIMESTAMP NULL,

    -- Price details
    price_per_unit DECIMAL(10, 2) NOT NULL,

    price_unit INT NOT NULL DEFAULT 1
        COMMENT '1 = Day, 2 = Night, 3 = Hours',

    special_discount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(12, 2) NOT NULL,

    currency_id INT NOT NULL DEFAULT 1
        COMMENT '1 = INR, 2 = USD, 3 = JPY',

    -- Booking status
    booking_status INT NOT NULL DEFAULT 1
        COMMENT '1 = Pending, 2 = Approved, 3 = Cancelled',

    booking_source INT NOT NULL DEFAULT 1
        COMMENT '1 = Website, 2 = Direct, 3 = Other',

    -- Payment details
    payment_status INT NOT NULL DEFAULT 1
        COMMENT '1 = Pending, 2 = Paid',

    payment_method VARCHAR(30) NULL,
    payment_reference VARCHAR(100) NULL,
    paid_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,

    -- Admin approval
    approved_by VARCHAR(150) NULL,
    approved_at TIMESTAMP NULL DEFAULT NULL,

    -- Cancellation details
    cancelled_at TIMESTAMP NULL,
    cancelled_by VARCHAR(150) NULL,
    cancellation_reason TEXT NULL,

    -- Additional information
    special_requests TEXT NULL,

    -- Audit fields
    created_by VARCHAR(150) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by VARCHAR(150) NULL,
    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    deleted_flg TINYINT(1) NOT NULL DEFAULT 0
        COMMENT '0 = Active, 1 = Deleted',

    -- Primary key
    PRIMARY KEY (id),

    -- Indexes
    INDEX idx_room_booking_room_dates (
        room_id,
        check_in,
        check_out
    ),
    INDEX idx_room_booking_customer_id (customer_id),
    INDEX idx_room_booking_status (booking_status),
    INDEX idx_room_booking_payment_status (payment_status),
    INDEX idx_room_booking_approved_by (approved_by),
    INDEX idx_room_booking_created_at (created_at)

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;