import pool from '../config/db.js';
import ApiResponse from '../utils/apiResponse.js';

const getDashboardStats = async (req, res, next) => {
  try {
    const [
      [totalsRows],
      [monthlyRows],
      [destinationRows],
      [recentRows],
    ] = await Promise.all([
      pool.query(`
        SELECT
          (SELECT COUNT(*) FROM tours) AS total_packages,
          (SELECT COUNT(*) FROM bookings) AS total_bookings,
          (SELECT COUNT(*) FROM bookings WHERE booking_status = 'pending') AS pending_bookings,
          (SELECT COUNT(*) FROM bookings WHERE booking_status = 'completed') AS completed_bookings,
          (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE payment_status = 'paid') AS total_revenue,
          (SELECT COUNT(DISTINCT email) FROM bookings) AS customer_count,
          (SELECT COUNT(*) FROM reviews) AS total_reviews,
          (SELECT COUNT(*) FROM reviews WHERE status = 'pending') AS pending_reviews
      `),
      pool.query(`
        SELECT MONTH(created_at) AS month_number,
               COUNT(*) AS bookings,
               COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END), 0) AS revenue
        FROM bookings
        WHERE YEAR(created_at) = YEAR(CURDATE())
        GROUP BY MONTH(created_at)
        ORDER BY month_number
      `),
      pool.query(`
        SELECT d.name AS destination, COUNT(*) AS bookings
        FROM bookings b
        INNER JOIN tours t ON t.id = b.tour_id
        LEFT JOIN destinations d ON d.id = t.destination_id
        GROUP BY d.id, d.name
        ORDER BY bookings DESC
        LIMIT 6
      `),
      pool.query(`
        SELECT b.id, b.booking_code, b.full_name, b.total_amount, b.booking_status,
               b.payment_status, b.travel_date, b.created_at, t.title AS tour_title
        FROM bookings b
        LEFT JOIN tours t ON t.id = b.tour_id
        ORDER BY b.created_at DESC
        LIMIT 6
      `),
    ]);

    const totals = totalsRows[0] || {};
    const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap = new Map(monthlyRows.map((row) => [Number(row.month_number), row]));
    const monthlyBookings = monthLabels.map((month, index) => ({
      month,
      bookings: Number(monthlyMap.get(index + 1)?.bookings || 0),
    }));
    const monthlyRevenue = monthLabels.map((month, index) => ({
      month,
      revenue: Number(monthlyMap.get(index + 1)?.revenue || 0),
    }));
    const recentBookings = recentRows.map((row) => ({
      id: Number(row.id),
      reference: row.booking_code,
      packageName: row.tour_title || 'Tour',
      fullName: row.full_name,
      createdAt: row.created_at,
      status: row.booking_status,
      paymentStatus: row.payment_status,
      totalAmount: Number(row.total_amount || 0),
      preferredTravelDate: row.travel_date,
    }));

    const data = {
      totalPackages: Number(totals.total_packages || 0),
      totalBookings: Number(totals.total_bookings || 0),
      pendingBookings: Number(totals.pending_bookings || 0),
      completedBookings: Number(totals.completed_bookings || 0),
      totalRevenue: Number(totals.total_revenue || 0),
      customerCount: Number(totals.customer_count || 0),
      totalReviews: Number(totals.total_reviews || 0),
      pendingReviews: Number(totals.pending_reviews || 0),
      monthlyBookings,
      monthlyRevenue,
      popularDestinations: destinationRows.map((row) => ({ destination: row.destination || 'Other', bookings: Number(row.bookings || 0) })),
      recentBookings,
    };

    return ApiResponse.success(res, 200, 'Dashboard statistics retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};

const dashboardController = { getDashboardStats };
export default dashboardController;
