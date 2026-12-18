import { Router, Request, Response } from "express";
import prisma from "../prisma";

const router = Router();

interface RoomBookingRequest {
  room_id: number;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  check_in: string;
  check_out: string;
  guest_count: number;
  special_requests?: string;
  price_unit: number;
}

// Based on your SQL schema:
// 1 = Pending, 2 = Approved, 3 = Cancelled
const ACTIVE_BOOKING_STATUSES = [1, 2];

// Based on your SQL schema:
// 1 = Day, 2 = Night, 3 = Hours
const PRICE_UNIT_IDS: Record<string, number> = {
  day: 1,
  night: 2,
  hour: 3,
};

const parseDate = (value: unknown): Date | null => {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  const date = new Date(value.trim().replace(" ", "T"));

  return Number.isNaN(date.getTime()) ? null : date;
};

const generateBookingReference = (): string => {
  const now = new Date();

  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();

  return `ROOM-${datePart}-${randomPart}`;
};

router.post("/", async (req: Request, res: Response) => {
  const body = req.body as Partial<RoomBookingRequest>;

  const roomId = Number(body.room_id);
  const guestCount = Number(body.guest_count);

  const customerName =
    typeof body.customer_name === "string" ? body.customer_name.trim() : "";

  const email = typeof body.email === "string" ? body.email.trim() : "";

  const phone = typeof body.phone === "string" ? body.phone.trim() : "";

  const address = typeof body.address === "string" ? body.address.trim() : "";

  const specialRequests =
    typeof body.special_requests === "string"
      ? body.special_requests.trim()
      : "";
  const priceUnit = Number(body.price_unit);
  // 1. Validate required fields.
  if (![1, 2, 3].includes(priceUnit)) {
    return res.status(400).json({
      success: false,
      code: "INVALID_PRICE_UNIT",
      message: "Please select a valid pricing type.",
    });
  }
  if (
    !Number.isSafeInteger(roomId) ||
    roomId <= 0 ||
    !customerName ||
    !email ||
    !phone ||
    !address ||
    typeof body.check_in !== "string" ||
    !body.check_in.trim() ||
    typeof body.check_out !== "string" ||
    !body.check_out.trim() ||
    body.guest_count === undefined ||
    body.guest_count === null ||
    String(body.guest_count).trim() === "" ||
    ![1, 2, 3].includes(priceUnit)
  ) {
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Please provide all required booking details.",
    });
  }

  // 2. Validate customer name.

  if (
    customerName.length < 3 ||
    customerName.length > 150 ||
    !/^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u.test(customerName)
  ) {
    return res.status(400).json({
      success: false,
      code: "INVALID_CUSTOMER_NAME",
      message: "Please enter a valid customer name.",
    });
  }

  // 3. Validate email.

  if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      success: false,
      code: "INVALID_EMAIL",
      message: "Please enter a valid email address.",
    });
  }

  // 4. Validate phone.

  const phoneDigits = phone.replace(/\D/g, "");

  if (
    phone.length > 20 ||
    !/^[0-9+()\-\s]+$/.test(phone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    return res.status(400).json({
      success: false,
      code: "INVALID_PHONE",
      message: "Please enter a valid phone number.",
    });
  }

  // 5. Validate address and special requests.

  if (address.length < 5 || address.length > 2000) {
    return res.status(400).json({
      success: false,
      code: "INVALID_ADDRESS",
      message: "Please enter a valid address.",
    });
  }

  if (specialRequests.length > 2000) {
    return res.status(400).json({
      success: false,
      code: "INVALID_SPECIAL_REQUESTS",
      message: "Special requests cannot exceed 2000 characters.",
    });
  }

  // 6. Validate guest count.

  if (!Number.isSafeInteger(guestCount) || guestCount < 1) {
    return res.status(400).json({
      success: false,
      code: "INVALID_GUEST_COUNT",
      message: "Guest count must be a positive whole number.",
    });
  }

  // 7. Validate booking dates.

  const checkIn = parseDate(body.check_in);
  const checkOut = parseDate(body.check_out);

  if (!checkIn || !checkOut) {
    return res.status(400).json({
      success: false,
      code: "INVALID_BOOKING_DATES",
      message: "Please provide valid check-in and check-out dates.",
    });
  }

  if (checkIn.getTime() <= Date.now()) {
    return res.status(400).json({
      success: false,
      code: "INVALID_CHECK_IN",
      message: "Check-in must be in the future.",
    });
  }

  if (checkOut.getTime() <= checkIn.getTime()) {
    return res.status(400).json({
      success: false,
      code: "INVALID_CHECK_OUT",
      message: "Check-out must be after check-in.",
    });
  }

  try {
    // 8. Customer registration and booking creation
    // happen inside one database transaction.

    const result = await prisma.$transaction(
      async (tx) => {
        // -----------------------------------------
        // 9. Find room
        // -----------------------------------------

        const room = await tx.m_rooms.findFirst({
          where: {
            id: roomId,
            deleted_flg: 0,
          },
        });

        if (!room) {
          return {
            success: false as const,
            httpStatus: 404,
            code: "ROOM_NOT_FOUND",
            message: "The selected room was not found.",
          };
        }

        // -----------------------------------------
        // 10. Check room availability
        // -----------------------------------------

        if (room.availability_status !== 1) {
          return {
            success: false as const,
            httpStatus: 409,
            code: "ROOM_UNAVAILABLE",
            message: "This room is currently unavailable.",
          };
        }

        // -----------------------------------------
        // 11. Check room capacity.
        // -----------------------------------------

        if (guestCount > room.capacity) {
          return {
            success: false as const,
            httpStatus: 400,
            code: "CAPACITY_EXCEEDED",
            message: `This room can accommodate a maximum of ${room.capacity} guests.`,
          };
        }

        // -----------------------------------------
        // 12. Check overlapping active bookings.
        //
        // Pending = 1
        // Approved = 2
        // Cancelled = 3 (does not block availability)
        // -----------------------------------------

        const conflictingBooking = await tx.t_room_booking.findFirst({
          where: {
            room_id: roomId,
            deleted_flg: false,
            booking_status: {
              in: ACTIVE_BOOKING_STATUSES,
            },
            check_in: {
              lt: checkOut,
            },
            check_out: {
              gt: checkIn,
            },
          },
          select: {
            id: true,
            booking_reference: true,
          },
        });

        if (conflictingBooking) {
          return {
            success: false as const,
            httpStatus: 409,
            code: "ROOM_ALREADY_BOOKED",
            message:
              "This room already has a booking during the selected period. Please choose different dates.",
          };
        }

        // =========================================
        // 13. VALIDATE ROOM PRICING
        // =========================================

        const roomAmount = Number(room.price);
        const selectedPriceUnit = Number(body.price_unit);

        if (!Number.isFinite(roomAmount) || roomAmount <= 0) {
          return {
            success: false as const,
            httpStatus: 400,
            code: "INVALID_ROOM_PRICE",
            message: "The selected room has an invalid price.",
          };
        }

        if (![1, 2, 3].includes(selectedPriceUnit)) {
          return {
            success: false as const,
            httpStatus: 400,
            code: "INVALID_PRICE_UNIT",
            message: "Please select a valid pricing type.",
          };
        }

        // =========================================
        // 14. CALCULATE BOOKING DURATION
        // =========================================

        const durationMs = checkOut.getTime() - checkIn.getTime();
        const durationHours = durationMs / (60 * 60 * 1000);

        let billableUnits = 0;
        let pricePerUnit = 0;
        let roomCharge = 0;
        let maintenanceAmount = 0;
        let totalAmount = 0;
        let pricingFormula = "";

        // =========================================
        // 15. PER DAY
        // Price = 100% of original room amount
        // Maintenance = 0%
        // =========================================

        if (selectedPriceUnit === 1) {
          if (durationMs % (24 * 60 * 60 * 1000) !== 0) {
            return {
              success: false as const,
              httpStatus: 400,
              code: "INVALID_DURATION",
              message: "Per Day booking requires complete 24-hour periods.",
            };
          }

          billableUnits = durationHours / 24;

          pricePerUnit = roomAmount;

          roomCharge = pricePerUnit * billableUnits;

          maintenanceAmount = 0;

          pricingFormula =
            `Per Day: Original Room Amount (${roomAmount}) × ${billableUnits} days. ` +
            `Maintenance: 0%. Room Charge: ${roomCharge}. ` +
            `Total = Room Charge + Maintenance.`;
        }

        // =========================================
        // 16. PER NIGHT
        // Price = 75% of original room amount
        // Maintenance = 25% of room charge
        // =========================================
        else if (selectedPriceUnit === 2) {
          if (durationHours !== 12) {
            return {
              success: false as const,
              httpStatus: 400,
              code: "INVALID_DURATION",
              message: "Per Night booking requires exactly 12 hours.",
            };
          }

          billableUnits = 1;

          pricePerUnit = roomAmount * 0.75;

          roomCharge = pricePerUnit * billableUnits;

          maintenanceAmount = roomCharge * 0.25;

          pricingFormula =
            `Per Night: Original Room Amount (${roomAmount}) × 75% = ${pricePerUnit}. ` +
            `Maintenance: ${roomCharge} × 25% = ${maintenanceAmount}. ` +
            `Total = ${roomCharge} + ${maintenanceAmount}.`;
        }

        // =========================================
        // 17. PER HOUR
        // Price = rounded hourly rate
        // Maintenance = 75% of room charge
        // =========================================
        else if (selectedPriceUnit === 3) {
          if (!Number.isInteger(durationHours) || durationHours < 1) {
            return {
              success: false as const,
              httpStatus: 400,
              code: "INVALID_DURATION",
              message: "Per Hour booking requires complete hours only.",
            };
          }

          billableUnits = durationHours;

          pricePerUnit = Math.ceil(roomAmount / 24 / 100) * 100;

          roomCharge = pricePerUnit * billableUnits;

          maintenanceAmount = roomCharge * 0.75;

          pricingFormula =
            `Per Hour: Original Room Amount (${roomAmount}) / 24 = ${roomAmount / 24}. ` +
            `Hourly Rate rounded up to nearest 100 = ${pricePerUnit}. ` +
            `Room Charge: ${pricePerUnit} × ${billableUnits} hours = ${roomCharge}. ` +
            `Maintenance: ${roomCharge} × 75% = ${maintenanceAmount}. ` +
            `Total = ${roomCharge} + ${maintenanceAmount}.`;
        }

        // =========================================
        // 18. ROUND ALL AMOUNTS
        // =========================================

        const roundAmount = (amount: number) => Number(amount.toFixed(2));

        pricePerUnit = roundAmount(pricePerUnit);
        roomCharge = roundAmount(roomCharge);
        maintenanceAmount = roundAmount(maintenanceAmount);

        totalAmount = roundAmount(roomCharge + maintenanceAmount);

        if (
          !Number.isFinite(pricePerUnit) ||
          !Number.isFinite(roomCharge) ||
          !Number.isFinite(maintenanceAmount) ||
          !Number.isFinite(totalAmount) ||
          totalAmount <= 0
        ) {
          return {
            success: false as const,
            httpStatus: 400,
            code: "INVALID_BOOKING_AMOUNT",
            message: "Unable to calculate the booking amount.",
          };
        }

        // Store a readable calculation record.
        pricingFormula +=
          ` Billable Units: ${billableUnits}. ` +
          `Final Room Charge: ${roomCharge}. ` +
          `Final Maintenance: ${maintenanceAmount}. ` +
          `Final Total: ${totalAmount}.`;

        // =========================================
        // 14. FIND EXISTING CUSTOMER
        // =========================================
        //
        // Match using mobile + email.
        // t_room_booking stores only customer_id.
        //
        // address remains required by the frontend
        // and validation, but is not inserted into
        // t_room_booking.

        let customer = await tx.t_customer.findFirst({
          where: {
            mobile: phone,
            email,
            deleted_flg: 0,
          },
        });

        // =========================================
        // 15. UPDATE EXISTING CUSTOMER
        // =========================================

        if (customer) {
          console.log(`Existing customer found: ${customer.customer_id}`);

          if (customer.customer_name.trim() !== customerName) {
            customer = await tx.t_customer.update({
              where: {
                id: customer.id,
              },
              data: {
                customer_name: customerName,
                updated_by: customer.customer_id,
              },
            });
          }
        } else {
          // =======================================
          // 16. CREATE NEW CUSTOMER
          // =======================================

          console.log("New customer - creating customer");

          const lastCustomer = await tx.t_customer.findFirst({
            orderBy: {
              id: "desc",
            },
            select: {
              id: true,
            },
          });

          const nextCustomerId = (lastCustomer?.id ?? 0) + 1;

          const customerId = `CUS${String(nextCustomerId).padStart(4, "0")}`;

          customer = await tx.t_customer.create({
            data: {
              customer_id: customerId,
              customer_name: customerName,
              mobile: phone,
              email,
              created_by: customerId,
            },
          });
        }

        // =========================================
        // 17. CREATE ROOM BOOKING
        // =========================================
        //
        // IMPORTANT:
        // Only customer_id is saved here.
        // The removed customer columns must not
        // appear in this create operation.

        const booking = await tx.t_room_booking.create({
          data: {
            booking_reference: generateBookingReference(),

            room_id: room.id,
            room_code: room.room_code,
            customer_id: customer.customer_id,

            check_in: checkIn,
            check_out: checkOut,
            guest_count: guestCount,

            // original room price from m_rooms
            room_amount: roomAmount,
            // 1 = Day, 2 = Night, 3 = Hour
            price_unit: selectedPriceUnit,
            // actual calculated unit rate
            price_per_unit: pricePerUnit,
            // number of days, nights, or hours
            billable_units: billableUnits,
            // maintenance charge
            maintenance_amount: maintenanceAmount,
            // text explanation of the calculation
            pricing_formula: pricingFormula,

            special_discount: 0,
            tax_amount: 0,
            // (pricePerUnit * billableUnits) + maintenanceAmount
            total_amount: totalAmount,

            currency_id: 1,

            // SQL schema: 1 = Pending.
            booking_status: 1,

            booking_source: 1,
            payment_status: 1,
            paid_amount: 0,

            special_requests: specialRequests || null,

            created_by: customer.customer_id,
            deleted_flg: false,
          },
        });

        // =========================================
        // 18. RETURN SUCCESS
        // =========================================

        return {
          success: true as const,
          code: "ROOM_BOOKING_CREATED",
          message: "Your room booking request has been submitted successfully.",
          customer,
          booking,
          room,
          totalAmount,
          billableUnits,
        };
      },
      {
        isolationLevel: "Serializable",
      },
    );

    // -----------------------------------------
    // 19. HANDLE VALIDATION / AVAILABILITY ERRORS
    // -----------------------------------------

    if (!result.success) {
      return res.status(result.httpStatus).json({
        success: false,
        code: result.code,
        message: result.message,
      });
    }

    // -----------------------------------------
    // 20. SUCCESS RESPONSE
    // -----------------------------------------

    return res.status(201).json({
      success: true,
      code: result.code,
      message: result.message,
      data: {
        customer_id: result.customer.customer_id,

        booking_id: result.booking.id,
        booking_reference: result.booking.booking_reference,

        room_id: result.room.id,
        room_name: result.room.room_name,
        room_code: result.room.room_code,

        check_in: result.booking.check_in,
        check_out: result.booking.check_out,
        guest_count: result.booking.guest_count,

        price_per_unit: result.booking.price_per_unit,
        price_unit: result.booking.price_unit,

        total_amount: result.booking.total_amount,
        billable_units: result.billableUnits,

        booking_status: result.booking.booking_status,
        payment_status: result.booking.payment_status,
      },
    });
  } catch (error) {
    console.error("Room booking registration error:", error);

    return res.status(500).json({
      success: false,
      code: "SERVER_ERROR",
      message: "Unable to register your room booking. Please try again.",
    });
  }
});

export default router;
