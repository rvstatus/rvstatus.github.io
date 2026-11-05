/*
Navicat MySQL Data Transfer

Source Server         : test
Source Server Version : 50505
Source Host           : localhost:3307
Source Database       : mandapam_booking

Target Server Type    : MYSQL
Target Server Version : 50505
File Encoding         : 65001

Date: 2026-11-05 13:50:04
*/

SET FOREIGN_KEY_CHECKS=0;
-- ----------------------------
-- Table structure for `t_room_booking`
-- ----------------------------
DROP TABLE IF EXISTS `t_room_booking`;
CREATE TABLE `t_room_booking` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `booking_reference` varchar(30) NOT NULL,
  `room_id` int(11) NOT NULL,
  `room_code` varchar(50) NOT NULL,
  `customer_id` varchar(150) NOT NULL,
  `check_in` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `check_out` timestamp NOT NULL DEFAULT current_timestamp(),
  `guest_count` int(11) NOT NULL,
  `checked_in_at` timestamp NULL DEFAULT NULL,
  `checked_out_at` timestamp NULL DEFAULT NULL,
  `room_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `price_unit` int(11) NOT NULL DEFAULT 1 COMMENT '1 = Day, 2 = Night, 3 = Hours',
  `price_per_unit` decimal(10,2) NOT NULL,
  `billable_units` decimal(10,2) NOT NULL DEFAULT 0.00,
  `maintenance_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `special_discount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `tax_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total_amount` decimal(12,2) NOT NULL,
  `pricing_formula` text DEFAULT NULL,
  `currency_id` int(11) NOT NULL DEFAULT 1 COMMENT '1 = INR, 2 = USD, 3 = JPY',
  `booking_status` int(11) NOT NULL DEFAULT 1 COMMENT '1 = Pending, 2 = Approved, 3 = Cancelled',
  `booking_source` int(11) NOT NULL DEFAULT 1 COMMENT '1 = Website, 2 = Direct, 3 = Other',
  `payment_status` int(11) NOT NULL DEFAULT 1 COMMENT '1 = Pending, 2 = Paid',
  `payment_method` varchar(30) DEFAULT NULL,
  `payment_reference` varchar(100) DEFAULT NULL,
  `paid_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `approved_by` varchar(150) DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `cancelled_at` timestamp NULL DEFAULT NULL,
  `cancelled_by` varchar(150) DEFAULT NULL,
  `cancellation_reason` text DEFAULT NULL,
  `special_requests` text DEFAULT NULL,
  `created_by` varchar(150) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_by` varchar(150) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_flg` tinyint(1) NOT NULL DEFAULT 0 COMMENT '0 = Active, 1 = Deleted',
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_reference` (`booking_reference`),
  KEY `idx_room_booking_room_dates` (`room_id`,`check_in`,`check_out`),
  KEY `idx_room_booking_customer_id` (`customer_id`),
  KEY `idx_room_booking_status` (`booking_status`),
  KEY `idx_room_booking_payment_status` (`payment_status`),
  KEY `idx_room_booking_approved_by` (`approved_by`),
  KEY `idx_room_booking_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of t_room_booking
-- ----------------------------
