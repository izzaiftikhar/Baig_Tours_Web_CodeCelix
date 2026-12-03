import { http } from "../api";
import { USE_MOCK } from "../config";
import { db, delay, matches, paginate } from "../mock/db";
import type { Booking, BookingUpdateInput, ListParams, Paginated } from "../types";

export interface BookingListParams extends ListParams {
  status?: string;
  paymentStatus?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const bookingService = {
  /** GET /bookings?page&limit&search&status&paymentStatus&dateFrom&dateTo */
  async list(params: BookingListParams = {}): Promise<Paginated<Booking>> {
    if (USE_MOCK) {
      let items = db.bookings.filter(
        (b) =>
          matches(`${b.fullName} ${b.reference} ${b.packageName} ${b.phone} ${b.email}`, params.search) &&
          (!params.status || params.status === "all" || b.status === params.status) &&
          (!params.paymentStatus || params.paymentStatus === "all" || b.paymentStatus === params.paymentStatus) &&
          (!params.dateFrom || b.createdAt.slice(0, 10) >= params.dateFrom) &&
          (!params.dateTo || b.createdAt.slice(0, 10) <= params.dateTo),
      );
      items = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return delay(paginate(items, params));
    }
    const res = await http.get<Booking[]>("/bookings", params as unknown as Record<string, unknown>);
    return { items: res.data, meta: res.meta! };
  },

  /** Used by Export buttons: fetch ALL rows matching the filters (backend should allow limit=1000 or a dedicated /bookings/export). */
  async listAll(params: BookingListParams = {}): Promise<Booking[]> {
    const res = await bookingService.list({ ...params, page: 1, limit: 1000 });
    return res.items;
  },

  /** GET /bookings/:id */
  async get(id: number): Promise<Booking> {
    if (USE_MOCK) {
      const b = db.bookings.find((x) => x.id === id);
      if (!b) throw new Error("Booking not found.");
      return delay(b);
    }
    return (await http.get<Booking>(`/bookings/${id}`)).data;
  },

  /** PATCH /bookings/:id  { status?, paymentStatus?, paidAmount?, adminNote? } */
  async update(id: number, input: BookingUpdateInput): Promise<Booking> {
    if (USE_MOCK) {
      const i = db.bookings.findIndex((x) => x.id === id);
      if (i < 0) throw new Error("Booking not found.");
      const cur = db.bookings[i];
      db.bookings[i] = {
        ...cur,
        status: input.status ?? cur.status,
        paymentStatus: input.paymentStatus ?? cur.paymentStatus,
        paidAmount: input.paidAmount ?? cur.paidAmount,
        updatedAt: new Date().toISOString(),
      };
      return delay(db.bookings[i]);
    }
    return (await http.patch<Booking>(`/bookings/${id}`, input)).data;
  },

  /** DELETE /bookings/:id (optional - not in the SRS, remove the button if backend does not support it) */
  async remove(id: number): Promise<void> {
    if (USE_MOCK) {
      db.bookings = db.bookings.filter((x) => x.id !== id);
      await delay(null, 250);
      return;
    }
    await http.delete(`/bookings/${id}`);
  },
};
