const ApiResponse = require('../utils/apiResponse');
const pool = require('../config/db');

/* ---------- GET /admin/dashboard-stats (admin) ---------- */
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [[pkg]] = await pool.query('SELECT COUNT(*) AS total FROM tours WHERE is_active = 1');
    const [[bookings]] = await pool.query(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(CASE WHEN booking_status = 'pending' THEN 1 ELSE 0 END), 0) AS pending
       FROM bookings`
    );
    const [[revenue]] = await pool.query(
      `SELECT COALESCE(SUM(total_amount), 0) AS total FROM bookings WHERE payment_status = 'paid'`
    );
    const [trends] = await pool.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS bookings
       FROM bookings
       WHERE created_at >= DATE_SUB(DATE_FORMAT(NOW(), '%Y-%m-01'), INTERVAL 5 MONTH)
       GROUP BY month
       ORDER BY month ASC`
    );

    return ApiResponse.success(res, 200, 'Dashboard statistics retrieved successfully', {
      totalPackages: Number(pkg ? pkg.total : 0),
      totalBookings: Number(bookings ? bookings.total : 0),
      pendingCount: Number(bookings ? bookings.pending : 0),
      totalRevenue: Number(revenue ? revenue.total : 0),
      monthlyTrends: (trends || []).map((t) => ({ month: t.month, bookings: Number(t.bookings) }))
    });
  } catch (error) {
    next(error);
  }
};
