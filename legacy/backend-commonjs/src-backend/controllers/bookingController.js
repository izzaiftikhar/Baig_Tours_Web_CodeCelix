const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');
const pool = require('../config/db');
const toCamelCase = require('../utils/toCamelCase');

const BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'];
const PAYMENT_STATUSES = ['unpaid', 'partially_paid', 'paid'];

const isValidPhone = (v) =>
  typeof v === 'string' && /^[+]?[\d\s\-()]+$/.test(v.trim()) && v.replace(/\D/g, '').length >= 7;
const isValidEmail = (v) => typeof v === 'string' && /^\S+@\S+\.\S+$/.test(v.trim());
const isValidDate = (v) => {
  if (!v || typeof v !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}($|T)/.test(v)) return false;
  return !isNaN(new Date(v).getTime());
};

function dateOnly(v) {
  if (!v) return v;
  if (v instanceof Date) {
    const y = v.getFullYear();
    const m = String(v.getMonth() + 1).padStart(2, '0');
    const d = String(v.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return String(v).slice(0, 10);
}

// camelCase output; `preferredDate` (frontend) mirrors `travelDate` (spec); travel date emitted as YYYY-MM-DD.
function mapBooking(row) {
  if (!row) return row;
  const b = toCamelCase(row);
  if (b.travelDate !== undefined) {
    b.travelDate = dateOnly(b.travelDate);
    b.preferredDate = b.travelDate;
  }
  if (b.totalAmount !== undefined && b.totalAmount !== null) b.totalAmount = Number(b.totalAmount);
  return b;
}

const BOOKING_SELECT = `
  SELECT b.*, t.title AS tour_title
  FROM bookings b
  LEFT JOIN tours t ON t.id = b.tour_id
`;

async function fetchBooking(executor, id) {
  const [rows] = await executor.query(`${BOOKING_SELECT} WHERE b.id = ?`, [id]);
  return rows && rows.length ? mapBooking(rows[0]) : null;
}

/* ---------- POST /bookings (public) ---------- */
exports.createBooking = async (req, res, next) => {
  let connection;
  try {
    const {
      tourId, fullName, phone, whatsapp, email, cnicPassport, city,
      adultsCount = 1, childrenCount = 0, preferredDate, travelDate, specialRequests
    } = req.body || {};

    const errors = [];
    if (!tourId || isNaN(Number(tourId))) errors.push({ field: 'tour_id', message: 'A valid tourId is required' });
    if (!fullName || !String(fullName).trim()) errors.push({ field: 'full_name', message: 'Full name is required' });
    if (!isValidPhone(phone)) errors.push({ field: 'phone', message: 'A valid phone number is required' });
    if (!isValidEmail(email)) errors.push({ field: 'email', message: 'A valid email is required' });
    if (!city || !String(city).trim()) errors.push({ field: 'city', message: 'City is required' });

    const travelDateValue = preferredDate || travelDate;
    if (!isValidDate(travelDateValue)) errors.push({ field: 'preferred_date', message: 'A valid preferredDate (YYYY-MM-DD) is required' });

    const adults = Number(adultsCount);
    const children = Number(childrenCount);
    if (!Number.isInteger(adults) || adults < 1) errors.push({ field: 'adults_count', message: 'adultsCount must be a whole number of at least 1' });
    if (!Number.isInteger(children) || children < 0) errors.push({ field: 'children_count', message: 'childrenCount must be a whole number of 0 or more' });

    if (errors.length) return ApiResponse.error(res, 400, 'Validation Error', errors);

    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Lock tour row: verify tour exists/active, check seats, read price.
    const [tours] = await connection.query(
      'SELECT id, title, price, discount_price, available_seats FROM tours WHERE id = ? AND is_active = 1 FOR UPDATE',
      [Number(tourId)]
    );
    if (!tours || tours.length === 0) throw new AppError('Tour package not found', 404);
    const tour = tours[0];

    const totalGuests = adults + children;
    const availableSeats = Number(tour.available_seats);
    if (availableSeats < totalGuests) {
      throw new AppError(`Not enough available seats. ${availableSeats} left, ${totalGuests} requested.`, 400);
    }

    const unitPrice = tour.discount_price !== null && tour.discount_price !== undefined
      ? Number(tour.discount_price)
      : Number(tour.price);
    const totalAmount = unitPrice * (adults + 0.5 * children);

    // Unique booking code inside the transaction.
    const [seq] = await connection.query('SELECT COALESCE(MAX(id), 0) + 1 AS next FROM bookings');
    const bookingCode = `BT-${1000 + Number(seq[0].next)}`;

    const [result] = await connection.query(
      `INSERT INTO bookings (
        booking_code, tour_id, full_name, phone, whatsapp, email, cnic_passport, city,
        adults_count, children_count, travel_date, special_requests, total_amount,
        booking_status, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'unpaid')`,
      [
        bookingCode,
        Number(tourId),
        String(fullName).trim(),
        String(phone).trim(),
        (whatsapp && String(whatsapp).trim()) || String(phone).trim(),
        String(email).trim(),
        cnicPassport ? String(cnicPassport).trim() : null,
        String(city).trim(),
        adults,
        children,
        travelDateValue.slice(0, 10),
        specialRequests ? String(specialRequests) : null,
        totalAmount
      ]
    );

    // Decrement seats.
    await connection.query('UPDATE tours SET available_seats = available_seats - ? WHERE id = ?', [totalGuests, Number(tourId)]);

    await connection.commit();
    connection.release();
    connection = null;

    const booking = await fetchBooking(pool, result.insertId);
    return ApiResponse.success(res, 201, 'Booking created successfully', booking);
  } catch (error) {
    if (connection) {
      try { await connection.rollback(); } catch { /* ignore */ }
      connection.release();
    }
    next(error);
  }
};

/* ---------- GET /bookings (admin) ---------- */
exports.getBookings = async (req, res, next) => {
  try {
    const { status, travelDate, search, page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];
    if (status) { conditions.push('b.booking_status = ?'); params.push(status); }
    if (travelDate) { conditions.push('b.travel_date = ?'); params.push(travelDate); }
    if (search) {
      conditions.push('(b.full_name LIKE ? OR b.email LIKE ? OR b.phone LIKE ? OR b.booking_code LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }
    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [countResult] = await pool.query(
      `SELECT COUNT(*) AS total FROM bookings b ${whereClause}`,
      params
    );
    const totalItems = countResult && countResult[0] ? Number(countResult[0].total) : 0;

    const [rows] = await pool.query(
      `${BOOKING_SELECT} ${whereClause} ORDER BY b.created_at DESC, b.id DESC LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    return ApiResponse.success(
      res,
      200,
      'Bookings retrieved successfully',
      (rows || []).map(mapBooking),
      {
        currentPage: pageNum,
        totalPages: Math.ceil(totalItems / limitNum) || 1,
        totalItems,
        limit: limitNum
      }
    );
  } catch (error) {
    next(error);
  }
};

/* ---------- GET /bookings/:id (admin) ---------- */
exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await fetchBooking(pool, req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));
    return ApiResponse.success(res, 200, 'Booking retrieved successfully', booking);
  } catch (error) {
    next(error);
  }
};

/* ---------- PATCH /bookings/:id/status (admin) ---------- */
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { bookingStatus, paymentStatus, adminNotes } = req.body || {};

    if (bookingStatus === undefined && paymentStatus === undefined && adminNotes === undefined) {
      return next(new AppError('Provide bookingStatus, paymentStatus, or adminNotes', 400));
    }
    if (bookingStatus !== undefined && !BOOKING_STATUSES.includes(bookingStatus)) {
      return next(new AppError(`bookingStatus must be one of: ${BOOKING_STATUSES.join(', ')}`, 400));
    }
    if (paymentStatus !== undefined && !PAYMENT_STATUSES.includes(paymentStatus)) {
      return next(new AppError(`paymentStatus must be one of: ${PAYMENT_STATUSES.join(', ')}`, 400));
    }

    const [existing] = await pool.query('SELECT id FROM bookings WHERE id = ?', [id]);
    if (!existing || existing.length === 0) return next(new AppError('Booking not found', 404));

    const updateFields = [];
    const params = [];
    if (bookingStatus !== undefined) { updateFields.push('booking_status = ?'); params.push(bookingStatus); }
    if (paymentStatus !== undefined) { updateFields.push('payment_status = ?'); params.push(paymentStatus); }
    if (adminNotes !== undefined) { updateFields.push('admin_notes = ?'); params.push(adminNotes); }

    params.push(id);
    await pool.query(`UPDATE bookings SET ${updateFields.join(', ')} WHERE id = ?`, params);

    const booking = await fetchBooking(pool, id);
    return ApiResponse.success(res, 200, 'Booking status updated successfully', booking);
  } catch (error) {
    next(error);
  }
};
