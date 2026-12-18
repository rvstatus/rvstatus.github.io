import { Router } from "express";
import prisma from "../prisma";
import {
  buildRoomBookingEmail,
  sendRoomBookingEmail,
} from "../services/roomBookingEmail.service";

const router = Router();

// Get all active room bookings.
router.get("/", async (req, res) => {
  try {
    const bookings = await prisma.t_room_booking.findMany({
      where: {
        deleted_flg: false,
      },
      orderBy: {
        created_at: "desc",
      },
    });

    const bookingsWithCustomer = await Promise.all(
      bookings.map(async (booking) => {
        const customer = await prisma.t_customer.findFirst({
          where: {
            customer_id: booking.customer_id,
            deleted_flg: 0,
          },
        });

        return {
          id: booking.id,
          booking_reference: booking.booking_reference,
          room_id: booking.room_id,
          room_code: booking.room_code,
          customer_id: booking.customer_id,
          customer_name: customer?.customer_name || "Unknown",
          mobile: customer?.mobile || "",
          email: customer?.email || "",
          check_in: booking.check_in,
          check_out: booking.check_out,
          guest_count: booking.guest_count,
          checked_in_at: booking.checked_in_at,
          checked_out_at: booking.checked_out_at,
          room_amount: booking.room_amount,
          price_unit: booking.price_unit,
          price_per_unit: booking.price_per_unit,
          billable_units: booking.billable_units,
          maintenance_amount: booking.maintenance_amount,
          special_discount: booking.special_discount,
          tax_amount: booking.tax_amount,
          total_amount: booking.total_amount,
          pricing_formula: booking.pricing_formula,
          currency_id: booking.currency_id,
          booking_status: booking.booking_status,
          booking_source: booking.booking_source,
          payment_status: booking.payment_status,
          payment_method: booking.payment_method,
          payment_reference: booking.payment_reference,
          paid_amount: booking.paid_amount,
          approved_by: booking.approved_by,
          approved_at: booking.approved_at,
          cancelled_at: booking.cancelled_at,
          cancelled_by: booking.cancelled_by,
          cancellation_reason: booking.cancellation_reason,
          special_requests: booking.special_requests,
          mail_send_details_id: booking.mail_send_details_id,
          created_at: booking.created_at,
        };
      }),
    );

    return res.status(200).json({
      success: true,
      data: bookingsWithCustomer,
    });
  } catch (error) {
    console.error("Get room bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load room bookings",
    });
  }
});

// Approve a room booking.
router.put("/:id/approve", async (req, res) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await prisma.t_room_booking.findFirst({
      where: {
        id: bookingId,
        deleted_flg: false,
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Room booking not found",
      });
    }

    if (booking.booking_status === 2) {
      return res.status(400).json({
        success: false,
        message: "Room booking is already approved.",
      });
    }

    if (booking.booking_status === 3) {
      return res.status(400).json({
        success: false,
        message: "Cancelled booking cannot be approved.",
      });
    }

    const adminName =
      typeof req.body?.admin_name === "string" && req.body.admin_name.trim()
        ? req.body.admin_name.trim()
        : "admin";

    const updatedBooking = await prisma.t_room_booking.update({
      where: {
        id: bookingId,
      },
      data: {
        booking_status: 2,
        approved_by: adminName,
        approved_at: new Date(),
        updated_by: adminName,
        mail_send_details_id: null,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Room booking approved successfully",
      data: updatedBooking,
    });
  } catch (error) {
    console.error("Approve room booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to approve room booking",
    });
  }
});

// Cancel a room booking.
router.put("/:id/cancel", async (req, res) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await prisma.t_room_booking.findFirst({
      where: {
        id: bookingId,
        deleted_flg: false,
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Room booking not found",
      });
    }

    if (booking.booking_status === 3) {
      return res.status(400).json({
        success: false,
        message: "Room booking is already cancelled",
      });
    }

    const adminName =
      typeof req.body?.admin_name === "string" && req.body.admin_name.trim()
        ? req.body.admin_name.trim()
        : "admin";

    const reason =
      typeof req.body?.cancellation_reason === "string"
        ? req.body.cancellation_reason.trim()
        : null;

    const updatedBooking = await prisma.t_room_booking.update({
      where: {
        id: bookingId,
      },
      data: {
        booking_status: 3,
        cancelled_at: new Date(),
        cancelled_by: adminName,
        cancellation_reason: reason,
        updated_by: adminName,
        mail_send_details_id: null,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Room booking cancelled successfully",
      data: updatedBooking,
    });
  } catch (error) {
    console.error("Cancel room booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel room booking",
    });
  }
});

// Revert a room booking to pending.
router.put("/:id/revert", async (req, res) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await prisma.t_room_booking.findFirst({
      where: {
        id: bookingId,
        deleted_flg: false,
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Room booking not found",
      });
    }

    if (booking.booking_status === 1) {
      return res.status(400).json({
        success: false,
        message: "Room booking is already pending",
      });
    }

    const adminName =
      typeof req.body?.admin_name === "string" && req.body.admin_name.trim()
        ? req.body.admin_name.trim()
        : "admin";

    const updatedBooking = await prisma.t_room_booking.update({
      where: {
        id: bookingId,
      },
      data: {
        booking_status: 1,
        approved_by: null,
        approved_at: null,
        cancelled_at: null,
        cancelled_by: null,
        cancellation_reason: null,
        updated_by: adminName,
        mail_send_details_id: null,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Room booking reverted to pending successfully",
      data: updatedBooking,
    });
  } catch (error) {
    console.error("Revert room booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to revert room booking",
    });
  }
});

// Send room booking email.
router.post("/:id/send-email", async (req, res) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await prisma.t_room_booking.findFirst({
      where: {
        id: bookingId,
        deleted_flg: false,
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Room booking not found",
      });
    }

    const customer = await prisma.t_customer.findFirst({
      where: {
        customer_id: booking.customer_id,
        deleted_flg: 0,
      },
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    if (!customer.email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer email address is not available",
      });
    }

    const status =
      booking.booking_status === 2
        ? "Approved"
        : booking.booking_status === 3
          ? "Cancelled"
          : "Pending";

    const adminName =
      typeof req.body?.admin_name === "string" && req.body.admin_name.trim()
        ? req.body.admin_name.trim()
        : "admin";

    const currencyMap: Record<number, string> = {
      1: "INR",
      2: "USD",
      3: "JPY",
    };

    const emailData = {
      customerName: customer.customer_name,
      customerEmail: customer.email.trim(),
      bookingReference: booking.booking_reference,
      roomCode: booking.room_code,
      checkIn: booking.check_in.toISOString(),
      checkOut: booking.check_out.toISOString(),
      guestCount: booking.guest_count,
      roomAmount: Number(booking.room_amount),
      maintenanceAmount: Number(booking.maintenance_amount),
      specialDiscount: Number(booking.special_discount),
      taxAmount: Number(booking.tax_amount),
      totalAmount: Number(booking.total_amount),
      paidAmount: Number(booking.paid_amount),
      currency: currencyMap[booking.currency_id] || "INR",
      status: status as "Pending" | "Approved" | "Cancelled",
      specialRequests: booking.special_requests,
    };

    const mail = buildRoomBookingEmail(emailData);

    const mailRecord = await prisma.t_mail_send_details.create({
      data: {
        customer_id: booking.customer_id,
        booking_id: booking.id,
        from_email: mail.fromEmail,
        to_email: mail.toEmail,
        subject: mail.subject,
        body: mail.body,
        mail_send_status: 0,
        created_by: adminName,
      },
    });

    // send room booking email.
    await sendRoomBookingEmail(emailData);

    // update email status and room booking email reference.
    await prisma.$transaction([
      // mark email as successfully sent.
      prisma.t_mail_send_details.update({
        where: {
          id: mailRecord.id,
        },
        data: {
          mail_send_status: 1,
          mail_send_date: new Date(),
          updated_by: adminName,
        },
      }),

      // store the latest sent email ID in room booking.
      prisma.t_room_booking.update({
        where: {
          id: booking.id,
        },
        data: {
          mail_send_details_id: mailRecord.id,
          updated_by: adminName,
        },
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: `Email sent successfully to ${customer.email}`,
      data: {
        booking_id: booking.id,
        mail_send_details_id: mailRecord.id,
        mail_send_status: 1,
      },
    });
  } catch (error) {
    console.error("Send room booking email error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send room booking email. Check server logs.",
    });
  }
});

export default router;
