import * as seed from "./data";
import type { ListParams, Paginated } from "../types";

/** In-memory copy of demo data. Resets on full page reload (intentional - it is demo data). */
export const db = {
  packages: structuredClone(seed.packages),
  bookings: structuredClone(seed.bookings),
  customers: structuredClone(seed.customers),
  blogs: structuredClone(seed.blogs),
  gallery: structuredClone(seed.gallery),
  reviews: structuredClone(seed.reviews),
  settings: structuredClone(seed.settings),
  notifications: structuredClone(seed.notifications),
};

export const delay = <T>(value: T, ms = 350): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));

export function nextId(items: { id: number }[]): number {
  return items.reduce((m, i) => Math.max(m, i.id), 0) + 1;
}

export function paginate<T>(items: T[], params: ListParams = {}): Paginated<T> {
  const page = Math.max(1, Number(params.page ?? 1));
  const limit = Math.max(1, Number(params.limit ?? 10));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  return { items: items.slice(start, start + limit), meta: { page, limit, total, totalPages } };
}

export function matches(text: string, search?: string): boolean {
  if (!search) return true;
  return text.toLowerCase().includes(search.toLowerCase());
}
