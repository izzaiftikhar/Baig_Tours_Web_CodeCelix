import { http } from "../api";
import { USE_MOCK } from "../config";
import { db, delay } from "../mock/db";
import type { AdminNotification, DashboardStats } from "../types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const dashboardService = {
  /** GET /dashboard/stats  - one call returning every number + chart series */
  async stats(): Promise<DashboardStats> {
    if (USE_MOCK) {
      const active = db.bookings.filter((b) => b.status !== "Cancelled");
      const year = new Date().getFullYear();
      const monthlyBookings = MONTHS.map((m, i) => ({
        month: m,
        bookings: db.bookings.filter((b) => new Date(b.createdAt).getUTCFullYear() === year && new Date(b.createdAt).getUTCMonth() === i).length,
      }));
      const monthlyRevenue = MONTHS.map((m, i) => ({
        month: m,
        revenue: active
          .filter((b) => new Date(b.createdAt).getUTCFullYear() === year && new Date(b.createdAt).getUTCMonth() === i)
          .reduce((s, b) => s + b.paidAmount, 0),
      }));
      const destCount = new Map<string, number>();
      db.bookings.forEach((b) => {
        const dest = db.packages.find((p) => p.id === b.packageId)?.destination ?? "Other";
        destCount.set(dest, (destCount.get(dest) ?? 0) + 1);
      });
      const popularDestinations = [...destCount.entries()]
        .map(([destination, bookings]) => ({ destination, bookings }))
        .sort((a, b) => b.bookings - a.bookings)
        .slice(0, 6);
      return delay({
        totalPackages: db.packages.length,
        totalBookings: db.bookings.length,
        pendingBookings: db.bookings.filter((b) => b.status === "Pending").length,
        completedBookings: db.bookings.filter((b) => b.status === "Completed").length,
        totalRevenue: active.reduce((s, b) => s + b.paidAmount, 0),
        customerCount: db.customers.length,
        totalReviews: db.reviews.length,
        pendingReviews: db.reviews.filter((r) => r.status === "Pending").length,
        monthlyBookings,
        monthlyRevenue,
        popularDestinations,
        recentBookings: [...db.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
      });
    }
    return (await http.get<DashboardStats>("/dashboard/stats")).data;
  },

  /** GET /notifications - dashboard notifications (new booking / inquiry / review) */
  async notifications(): Promise<AdminNotification[]> {
    if (USE_MOCK) return delay(db.notifications, 150);
    return (await http.get<AdminNotification[]>("/notifications")).data;
  },

  /** PATCH /notifications/read-all */
  async markAllRead(): Promise<void> {
    if (USE_MOCK) {
      db.notifications.forEach((n) => (n.isRead = true));
      return;
    }
    await http.patch("/notifications/read-all");
  },
};
