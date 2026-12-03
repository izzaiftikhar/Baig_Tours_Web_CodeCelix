import { http } from "../api";
import { USE_MOCK } from "../config";
import { db, delay, matches, paginate } from "../mock/db";
import type { Customer, CustomerDetail, ListParams, Paginated } from "../types";

export const customerService = {
  /** GET /customers?page&limit&search&city */
  async list(params: ListParams & { city?: string } = {}): Promise<Paginated<Customer>> {
    if (USE_MOCK) {
      const items = db.customers.filter(
        (c) =>
          matches(`${c.name} ${c.email} ${c.phone}`, params.search) &&
          (!params.city || params.city === "all" || c.city === params.city),
      );
      return delay(paginate(items, params));
    }
    const res = await http.get<Customer[]>("/customers", params);
    return { items: res.data, meta: res.meta! };
  },

  /** GET /customers/:id  (includes booking history) */
  async get(id: number): Promise<CustomerDetail> {
    if (USE_MOCK) {
      const c = db.customers.find((x) => x.id === id);
      if (!c) throw new Error("Customer not found.");
      return delay({ ...c, bookings: db.bookings.filter((b) => b.customerId === id) });
    }
    return (await http.get<CustomerDetail>(`/customers/${id}`)).data;
  },

  /** GET /customers/cities - optional helper for the city filter; falls back to cities found in the loaded list */
  async cities(): Promise<string[]> {
    if (USE_MOCK) return delay([...new Set(db.customers.map((c) => c.city))].sort(), 50);
    try {
      return (await http.get<string[]>("/customers/cities")).data;
    } catch {
      return [];
    }
  },
};
