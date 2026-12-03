import { randomBytes } from "crypto";
import ExcelJs from "exceljs";
import PDFDocument from "pdfkit";
import ApiResponse from "../utils/apiResponse.js";
import AppError from "../utils/appError.js";
import pool from "../config/db.js";
import buildBookingFilters from "../utils/bookingFilter.js";
import { sendEmail } from "../utils/sendEmail.js";
import { bookingConfirmationTemplate } from "../templates/bookingEmailTemplate.js";
export const createBooking = async (req, res, next) => {
  let connection;
  try {
    const {
      tour_id,
      full_name,
      phone,
      whatsapp,
      email,
      cnic_passport,
      city,
      adults_count = 1,
      children_count = 0,
      special_requests,
    } = req.body;

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [tours] = await connection.query(
      'SELECT id, title, price, discount_price, departure_date, available_seats FROM tours WHERE id = ? AND is_active = 1 LIMIT 1 FOR UPDATE',
      [tour_id],
    );
    if (tours.length === 0) throw new AppError('Tour package not found', 404);

    const tour = tours[0];
    const departureDate = new Date(tour.departure_date);
    const today = new Date();
    departureDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    if (departureDate < today) throw new AppError('Bookings are closed. The departure date has passed.', 400);

    const guestCount = Number(adults_count) + Number(children_count);
    if (guestCount > Number(tour.available_seats)) {
      throw new AppError(`Only ${Number(tour.available_seats)} seats are available for this tour.`, 400);
    }

    const unitPrice = Number(tour.discount_price ?? tour.price);
    const totalAmount = Number(adults_count) * unitPrice + Number(children_count) * unitPrice * 0.5;
    const bookingCode = `BT-${Date.now()}-${randomBytes(3).toString('hex').toUpperCase()}`;

    const [result] = await connection.query(
      `INSERT INTO bookings (
        booking_code, tour_id, full_name, phone, whatsapp, email,
        cnic_passport, city, adults_count, children_count, travel_date,
        total_amount, special_requests, booking_status, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'unpaid')`,
      [bookingCode, tour_id, full_name, phone, whatsapp || phone, email,
        cnic_passport || null, city, adults_count, children_count,
        tour.departure_date, totalAmount, special_requests || null],
    );

    await connection.query(
      'UPDATE tours SET available_seats = available_seats - ? WHERE id = ?',
      [guestCount, tour_id],
    );
    const [bookings] = await connection.query('SELECT * FROM bookings WHERE id = ?', [result.insertId]);
    await connection.commit();

    const emailData = {
      full_name,
      booking_id: bookings[0].booking_code,
      tour_title: tour.title,
      adults_count,
      children_count,
      departure_date: tour.departure_date,
    };
    await sendEmail({
      to: bookings[0].email,
      subject: 'Baig Tours booking request received',
      html: bookingConfirmationTemplate(emailData),
    });
    if (process.env.ADMIN_NOTIFICATION_EMAIL) {
      await sendEmail({
        to: process.env.ADMIN_NOTIFICATION_EMAIL,
        subject: `New Baig Tours booking: ${bookings[0].booking_code}`,
        html: bookingConfirmationTemplate(emailData),
      });
    }

    return ApiResponse.success(res, 201, 'Booking submitted successfully', bookings[0]);
  } catch (error) {
    if (connection) await connection.rollback();
    next(error);
  } finally {
    if (connection) connection.release();
  }
};

export const listBookingWithFilters = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10),
    );
    const offset = (page - 1) * limit;

    const { whereClause, params } = buildBookingFilters(req.query);

    const countSql = `SELECT COUNT(*) as total FROM bookings b ${whereClause}`;
    const [countResult] = await pool.query(countSql, params);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    const sql = `
      SELECT b.*, t.title as tour_title
      FROM bookings b
      LEFT JOIN tours t ON b.tour_id = t.id
      ${whereClause}
      ORDER BY b.created_at DESC, b.id DESC
      LIMIT ? OFFSET ?
    `;

    const [rows] = await pool.query(sql, [...params, limit, offset]);

    return ApiResponse.success(
      res,
      200,
      "Bookings retrieved successfully",
      rows,
      {
        currentPage: page,
        totalPages: Math.ceil(total / limit) || 1,
        totalItems: total,
        limit,
      },
    );
  } catch (error) {
    next(error);
  }
};

export const getBookingAndCustomerDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const bookingId = Number(id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return next(new AppError("Invalid booking ID", 400));
    }

    const [rows] = await pool.query(
      `SELECT b.*, t.title AS tour_title
       FROM bookings b
       LEFT JOIN tours t ON b.tour_id = t.id
       WHERE b.id = ?
       LIMIT 1`,
      [bookingId],
    );

    if (rows.length === 0) {
      return next(new AppError("Booking not found", 404));
    }

    return ApiResponse.success(
      res,
      200,
      "Booking details retrieved successfully",
      rows[0],
    );
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { booking_status, payment_status } = req.body || {};

    const [booking] = await pool.query(
      "SELECT id FROM bookings WHERE id = ? LIMIT 1",
      [id],
    );
    if (!booking || booking.length === 0) {
      return next(new AppError("Booking not found", 404));
    }

    const updateFields = [];
    const params = [];

    if (booking_status !== undefined) {
      updateFields.push("booking_status = ?");
      params.push(booking_status);
    }

    if (payment_status !== undefined) {
      updateFields.push("payment_status = ?");
      params.push(payment_status);
    }

    if (updateFields.length === 0) {
      return next(
        new AppError("No valid status fields provided for update", 400),
      );
    }

    params.push(id);
    await pool.query(
      `UPDATE bookings SET ${updateFields.join(", ")} WHERE id = ?`,
      params,
    );

    const [updatedBooking] = await pool.query(
      "SELECT * FROM bookings WHERE id = ? LIMIT 1",
      [id],
    );
    return ApiResponse.success(
      res,
      200,
      "Booking updated successfully",
      updatedBooking[0],
    );
  } catch (error) {
    next(error);
  }
};

export const downloadFilteredLists = async (req, res, next) => {
  try {
    const { whereClause, params } = buildBookingFilters(req.query);

    const sql = `
      SELECT b.*, t.title AS tour_title
      FROM bookings b
      LEFT JOIN tours t ON b.tour_id = t.id
      ${whereClause}
      ORDER BY b.created_at DESC, b.id DESC
    `;

    const [bookings] = await pool.query(sql, params);

    const workbook = new ExcelJs.Workbook();
    const worksheet = workbook.addWorksheet("Bookings");

    worksheet.columns = [
      { header: "ID", key: "id", width: 10 },
      { header: "Booking Code", key: "booking_code", width: 20 },
      { header: "Customer Name", key: "full_name", width: 25 },
      { header: "Tour", key: "tour_title", width: 25 },
      { header: "Phone", key: "phone", width: 18 },
      { header: "Email", key: "email", width: 30 },
      { header: "City", key: "city", width: 18 },
      { header: "Adults", key: "adults_count", width: 10 },
      { header: "Children", key: "children_count", width: 10 },
      { header: "Travel Date", key: "travel_date", width: 15 },
      { header: "Total Amount", key: "total_amount", width: 15 },
      { header: "Booking Status", key: "booking_status", width: 18 },
      { header: "Payment Status", key: "payment_status", width: 18 },
      { header: "Created At", key: "created_at", width: 22 },
    ];

    bookings.forEach((booking) => {
      worksheet.addRow({
        ...booking,
        travel_date: booking.travel_date
          ? String(booking.travel_date).slice(0, 10)
          : "",
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="bookings.xlsx"',
    );
    return res.status(200).send(Buffer.from(buffer));
  } catch (error) {
    next(error);
  }
};

export const getBookingAndCustomerDetailsPdf = async (req, res, next) => {
  try {
    const { id } = req.params;
    const bookingId = Number(id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return next(new AppError("Invalid booking ID", 400));
    }

    const [rows] = await pool.query(
      `SELECT b.*, t.title AS tour_title
       FROM bookings b
       LEFT JOIN tours t ON b.tour_id = t.id
       WHERE b.id = ?
       LIMIT 1`,
      [bookingId],
    );

    if (rows.length === 0) {
      return next(new AppError("Booking not found", 404));
    }

    const booking = rows[0];
    const doc = new PDFDocument({ size: "A4", margin: 50 });

    doc.on("error", (error) => {
      if (!res.headersSent) next(error);
      else res.destroy(error);
    });

    const safeBookingCode = String(booking.booking_code).replace(
      /[^a-zA-Z0-9_-]/g,
      "_",
    );
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="voucher-${safeBookingCode}.pdf"`,
    );

    doc.pipe(res);

    doc
      .fontSize(22)
      .font("Helvetica-Bold")
      .text("BAIG TOURS", { align: "center" });
    doc
      .fontSize(12)
      .font("Helvetica")
      .text("Booking Confirmation Voucher", { align: "center" });
    doc.moveDown(1.5);

    doc.fontSize(16).font("Helvetica-Bold").text("Booking Details");
    doc.fontSize(11).font("Helvetica");
    doc.text(`Booking Code: ${booking.booking_code}`);
    doc.text(`Booking Status: ${booking.booking_status}`);
    doc.text(`Payment Status: ${booking.payment_status}`);
    doc.text(`Booking Date: ${String(booking.created_at).slice(0, 10)}`);
    doc.moveDown();

    doc.fontSize(16).font("Helvetica-Bold").text("Customer Information");
    doc.fontSize(11).font("Helvetica");
    doc.text(`Name: ${booking.full_name}`);
    doc.text(`Phone: ${booking.phone}`);
    doc.text(`Email: ${booking.email}`);
    doc.text(`City: ${booking.city}`);
    doc.moveDown();

    doc.fontSize(16).font("Helvetica-Bold").text("Tour Information");
    doc.fontSize(11).font("Helvetica");
    doc.text(`Tour: ${booking.tour_title || "N/A"}`);
    doc.text(`Travel Date: ${String(booking.travel_date).slice(0, 10)}`);
    doc.text(`Adults: ${booking.adults_count}`);
    doc.text(`Children: ${booking.children_count}`);
    doc.text(
      `Total Amount: PKR ${Number(booking.total_amount || 0).toLocaleString()}`,
    );
    doc.moveDown(2);

    doc
      .fontSize(10)
      .text("Thank you for traveling with Baig Tours!", { align: "center" });
    doc.end();
  } catch (error) {
    next(error);
  }
};

export const getBookingHistoryAndCustomerInfo = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10),
    );
    const offset = (page - 1) * limit;

    const countSql = `
      SELECT COUNT(DISTINCT email) AS total_customers
      FROM bookings
      WHERE email IS NOT NULL AND email != ''
    `;
    const [countResult] = await pool.query(countSql);
    const totalCustomers =
      countResult && countResult[0]
        ? Number(countResult[0].total_customers)
        : 0;

    const sql = `
      SELECT
        b.email,
        MAX(b.full_name) AS full_name,
        MAX(b.phone) AS phone,
        MAX(b.city) AS city,
        COUNT(*) AS total_bookings,
        COALESCE(SUM(b.total_amount), 0) AS total_spent,
        MIN(b.created_at) AS first_booking_date,
        MAX(b.created_at) AS last_booking_date
      FROM bookings b
      WHERE b.email IS NOT NULL AND b.email != ''
      GROUP BY b.email
      ORDER BY last_booking_date DESC
      LIMIT ? OFFSET ?
    `;

    const [customers] = await pool.query(sql, [limit, offset]);

    return ApiResponse.success(
      res,
      200,
      "Customer profiles retrieved successfully",
      customers,
      {
        totalCustomers,
        totalPages: Math.ceil(totalCustomers / limit) || 1,
        currentPage: page,
        limit,
      },
    );
  } catch (error) {
    next(error);
  }
};
