
import pool from '../config/db.js';
import ApiResponse from '../utils/apiResponse.js';
import AppError from '../utils/appError.js';

export const getMonthlyReport = async (req, res, next) => {
  try {
    const year = Number(req.query.year || new Date().getFullYear());

    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return next(new AppError('Please provide a valid year', 400));
    }

    const [rows] = await pool.execute(
      `WITH RECURSIVE months AS (
        SELECT 1 AS month_number
        UNION ALL
        SELECT month_number + 1
        FROM months
        WHERE month_number < 12
      )
      SELECT
        m.month_number,
        ELT(
          m.month_number,
          'January', 'February', 'March', 'April',
          'May', 'June', 'July', 'August',
          'September', 'October', 'November', 'December'
        ) AS month_name,

        COUNT(b.id) AS total_bookings,

        SUM(CASE WHEN b.booking_status = 'pending' THEN 1 ELSE 0 END)
          AS pending_bookings,

        SUM(CASE WHEN b.booking_status = 'confirmed' THEN 1 ELSE 0 END)
          AS confirmed_bookings,

        SUM(CASE WHEN b.booking_status = 'completed' THEN 1 ELSE 0 END)
          AS completed_bookings,

        SUM(CASE WHEN b.booking_status = 'cancelled' THEN 1 ELSE 0 END)
          AS cancelled_bookings,

        COALESCE(
          SUM(
            CASE
              WHEN b.payment_status = 'paid'
                AND b.booking_status != 'cancelled'
              THEN COALESCE(b.total_amount, 0)
              ELSE 0
            END
          ), 0
        ) AS paid_booking_value,

        COALESCE(
          SUM(
            CASE
              WHEN b.booking_status != 'cancelled'
              THEN COALESCE(b.total_amount, 0)
              ELSE 0
            END
          ), 0
        ) AS active_booking_value

      FROM months m
      LEFT JOIN bookings b
        ON YEAR(b.created_at) = ?
        AND MONTH(b.created_at) = m.month_number

      GROUP BY m.month_number
      ORDER BY m.month_number`,
      [year]
    );

    const monthlyData = rows.map((row) => ({
      monthNumber: Number(row.month_number),
      month: row.month_name,
      totalBookings: Number(row.total_bookings),
      pendingBookings: Number(row.pending_bookings),
      confirmedBookings: Number(row.confirmed_bookings),
      completedBookings: Number(row.completed_bookings),
      cancelledBookings: Number(row.cancelled_bookings),
      paidBookingValue: Number(row.paid_booking_value),
      activeBookingValue: Number(row.active_booking_value)
    }));

    const totals = monthlyData.reduce(
      (result, month) => {
        result.totalBookings += month.totalBookings;
        result.paidBookingValue += month.paidBookingValue;
        result.activeBookingValue += month.activeBookingValue;
        return result;
      },
      {
        totalBookings: 0,
        paidBookingValue: 0,
        activeBookingValue: 0
      }
    );

    return ApiResponse.success(
      res,
      200,
      'Monthly booking report retrieved successfully',
      {
        year,
        totals,
        monthlyData
      }
    );
  } catch (error) {
    next(error);
  }
};
