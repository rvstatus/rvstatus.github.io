import { Router, Request, Response } from "express";
import prisma from "../prisma";

const router = Router();

// GET /api/admin/room-bookings/dashboard
router.get("/", async (_req: Request, res: Response) => {
  try {
    // 1. Get booking statistics and recent bookings.
    const [
      totalBookings,
      pendingBookings,
      approvedBookings,
      cancelledBookings,
      totalCustomers,
      recentBookings,
    ] = await Promise.all([
      prisma.t_room_booking.count({
        where: { deleted_flg: false },
      }),

      prisma.t_room_booking.count({
        where: {
          deleted_flg: false,
          booking_status: 1,
        },
      }),

      prisma.t_room_booking.count({
        where: {
          deleted_flg: false,
          booking_status: 2,
        },
      }),

      prisma.t_room_booking.count({
        where: {
          deleted_flg: false,
          booking_status: 3,
        },
      }),

      // Count unique customers who have active room bookings.
      prisma.t_room_booking
        .findMany({
          where: {
            deleted_flg: false,
          },
          distinct: ["customer_id"],
          select: {
            customer_id: true,
          },
        })
        .then((customers) => customers.length),

      prisma.t_room_booking.findMany({
        where: {
          deleted_flg: false,
        },
        orderBy: {
          created_at: "desc",
        },
        take: 10,
        select: {
          id: true,
          booking_reference: true,
          room_id: true,
          room_code: true,
          customer_id: true,
          check_in: true,
          check_out: true,
          guest_count: true,
          price_per_unit: true,
          price_unit: true,
          total_amount: true,
          paid_amount: true,
          booking_status: true,
          payment_status: true,
          created_at: true,
        },
      }),
    ]);

    // 2. Collect customer IDs and room IDs.
    const customerIds = [
      ...new Set(recentBookings.map((booking) => booking.customer_id)),
    ];

    const roomIds = [
      ...new Set(recentBookings.map((booking) => booking.room_id)),
    ];

    // 3. Get customer and room information.
    const [customers, rooms] = await Promise.all([
      customerIds.length
        ? prisma.t_customer.findMany({
            where: {
              customer_id: { in: customerIds },
            },
            select: {
              customer_id: true,
              customer_name: true,
              mobile: true,
              email: true,
            },
          })
        : Promise.resolve([]),

      roomIds.length
        ? prisma.m_rooms.findMany({
            where: {
              id: { in: roomIds },
            },
            select: {
              id: true,
              room_name: true,
              room_code: true,
            },
          })
        : Promise.resolve([]),
    ]);

    // 4. Create lookup maps.
    const customerMap = new Map(
      customers.map((customer) => [customer.customer_id, customer]),
    );

    const roomMap = new Map(rooms.map((room) => [room.id, room]));

    // 5. Combine booking, customer, and room information.
    const formattedBookings = recentBookings.map((booking) => {
      const customer = customerMap.get(booking.customer_id);
      const room = roomMap.get(booking.room_id);

      return {
        ...booking,
        customer_name: customer?.customer_name ?? "Unknown Customer",
        mobile: customer?.mobile ?? "",
        email: customer?.email ?? "",
        room_name: room?.room_name ?? "Unknown Room",
      };
    });

    // 6. Return dashboard data.
    return res.status(200).json({
      success: true,
      message: "Room booking dashboard loaded successfully.",
      data: {
        totalBookings,
        pendingBookings,
        approvedBookings,
        cancelledBookings,
        totalCustomers,
        recentBookings: formattedBookings,
      },
    });
  } catch (error) {
    console.error("Room dashboard API error:", error);

    return res.status(500).json({
      success: false,
      code: "ROOM_DASHBOARD_ERROR",
      message: "Unable to load room booking dashboard.",
    });
  }
});

export default router;
