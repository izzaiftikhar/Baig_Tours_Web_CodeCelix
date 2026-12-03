import { http } from "../api";
import { USE_MOCK } from "../config";
import { db, delay, matches, paginate } from "../mock/db";
import type { ListParams, Paginated, Review, ReviewStatus } from "../types";

export const reviewService = {
  /** GET /reviews?page&limit&search&status */
  async list(params: ListParams & { status?: string } = {}): Promise<Paginated<Review>> {
    if (USE_MOCK) {
      const items = db.reviews
        .filter((r) => matches(`${r.customerName} ${r.tourName} ${r.comment}`, params.search) && (!params.status || params.status === "all" || r.status === params.status))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return delay(paginate(items, params));
    }
    const res = await http.get<Review[]>("/reviews", params);
    return { items: res.data, meta: res.meta! };
  },

  /** PATCH /reviews/:id/status  { status: "Approved" | "Rejected" | "Pending" } */
  async setStatus(id: number, status: ReviewStatus): Promise<Review> {
    if (USE_MOCK) {
      const r = db.reviews.find((x) => x.id === id);
      if (!r) throw new Error("Review not found.");
      r.status = status;
      return delay(r, 200);
    }
    return (await http.patch<Review>(`/reviews/${id}/status`, { status })).data;
  },

  /** DELETE /reviews/:id */
  async remove(id: number): Promise<void> {
    if (USE_MOCK) {
      db.reviews = db.reviews.filter((x) => x.id !== id);
      await delay(null, 200);
      return;
    }
    await http.delete(`/reviews/${id}`);
  },
};
