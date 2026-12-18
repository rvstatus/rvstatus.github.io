import nodemailer from "nodemailer";

// Get Gmail credentials from environment variables.
const gmailUser = process.env.GMAIL_USER;
const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;

// Check Gmail configuration.
if (!gmailUser || !gmailAppPassword) {
  console.warn("Gmail configuration missing: GMAIL_USER / GMAIL_APP_PASSWORD");
}

// Create Gmail transporter.
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: gmailUser,
    pass: gmailAppPassword,
  },
});

// Define room booking email data.
export interface RoomBookingEmailData {
  customerName: string;
  customerEmail: string;
  bookingReference: string;
  roomCode: string;
  checkIn: string;
  checkOut: string;
  guestCount: number;
  roomAmount: number;
  maintenanceAmount: number;
  specialDiscount: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  currency: string;
  status: "Pending" | "Approved" | "Cancelled";
  specialRequests: string | null;
}

// Prepare room booking email.
export const buildRoomBookingEmail = (data: RoomBookingEmailData) => {
  const {
    customerName,
    customerEmail,
    bookingReference,
    roomCode,
    checkIn,
    checkOut,
    guestCount,
    roomAmount,
    maintenanceAmount,
    specialDiscount,
    taxAmount,
    totalAmount,
    paidAmount,
    currency,
    status,
    specialRequests,
  } = data;

  // Check Gmail configuration.
  if (!gmailUser || !gmailAppPassword) {
    throw new Error("Gmail is not configured");
  }

  // Format dates.
  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const formattedCheckIn = formatDate(checkIn);
  const formattedCheckOut = formatDate(checkOut);

  // Format currency amounts.
  const formatAmount = (amount: number) => `${currency} ${amount.toFixed(2)}`;

  // Email subject.
  const subject = `Room Booking ${status} - ${bookingReference} | Palaiya Marriage Hall`;

  // Email HTML content.
  const body = `
    <div style="font-family:Arial,sans-serif;max-width:650px;margin:0 auto;color:#333">

      <div style="background:#6d3b24;color:#fff;padding:24px;text-align:center">
        <h2 style="margin:0">Palaiya Marriage Hall</h2>
        <p style="margin:8px 0 0">Room Booking Confirmation</p>
      </div>

      <div style="padding:30px">

        <p>Dear <strong>${customerName}</strong>,</p>

        <p>Your room booking status has been updated.</p>

        <div style="background:#faf7f5;border:1px solid #e5e5e5;border-radius:8px;padding:20px;margin:20px 0">

          <h3 style="color:#6d3b24;margin-top:0">Booking Details</h3>

          <p><strong>Booking Reference:</strong> ${bookingReference}</p>
          <p><strong>Room Code:</strong> ${roomCode}</p>
          <p><strong>Check-in:</strong> ${formattedCheckIn}</p>
          <p><strong>Check-out:</strong> ${formattedCheckOut}</p>
          <p><strong>Guests:</strong> ${guestCount}</p>

          <hr style="border:0;border-top:1px solid #ddd;margin:20px 0"/>

          <h3 style="color:#6d3b24">Payment Details</h3>

          <p><strong>Room Amount:</strong> ${formatAmount(roomAmount)}</p>
          <p><strong>Maintenance Amount:</strong> ${formatAmount(maintenanceAmount)}</p>
          <p><strong>Special Discount:</strong> ${formatAmount(specialDiscount)}</p>
          <p><strong>Tax Amount:</strong> ${formatAmount(taxAmount)}</p>

          <p style="font-size:18px">
            <strong>Total Amount:</strong> ${formatAmount(totalAmount)}
          </p>

          <p><strong>Paid Amount:</strong> ${formatAmount(paidAmount)}</p>
          <p><strong>Balance Amount:</strong> ${formatAmount(Math.max(0, totalAmount - paidAmount))}</p>

          <hr style="border:0;border-top:1px solid #ddd;margin:20px 0"/>

          <p>
            <strong>Booking Status:</strong>
            <span style="font-weight:bold;color:${
              status === "Approved"
                ? "#2e7d32"
                : status === "Cancelled"
                  ? "#c62828"
                  : "#ed6c02"
            }">
              ${status}
            </span>
          </p>

          ${
            specialRequests
              ? `<p><strong>Special Requests:</strong> ${specialRequests}</p>`
              : ""
          }

        </div>

        ${
          status === "Approved"
            ? '<p style="color:#2e7d32;font-weight:bold">Your room booking has been approved.</p>'
            : status === "Cancelled"
              ? '<p style="color:#c62828;font-weight:bold">Your room booking has been cancelled.</p>'
              : '<p style="color:#ed6c02;font-weight:bold">Your room booking is currently pending approval.</p>'
        }

        <p>Thank you for choosing Palaiya Marriage Hall.</p>

        <p>
          Regards,<br/>
          <strong>Palaiya Marriage Hall</strong>
        </p>

      </div>
    </div>
  `;

  // Return email details.
  return {
    from: `"Palaiya Marriage Hall" <${gmailUser}>`,
    to: customerEmail,
    subject,
    html: body,
    fromEmail: gmailUser,
    toEmail: customerEmail,
    body,
  };
};

// Send room booking email.
export const sendRoomBookingEmail = async (data: RoomBookingEmailData) => {
  const message = buildRoomBookingEmail(data);

  const info = await transporter.sendMail({
    from: message.from,
    to: message.to,
    subject: message.subject,
    html: message.html,
  });

  return {
    ...message,
    messageId: info.messageId,
  };
};
