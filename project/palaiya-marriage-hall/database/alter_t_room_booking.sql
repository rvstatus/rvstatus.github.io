ALTER TABLE `t_room_booking`
ADD COLUMN `mail_send_details_id` INT(11) DEFAULT NULL
AFTER `special_requests`;