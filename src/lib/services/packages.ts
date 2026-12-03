import { http } from "../api";
import { USE_MOCK } from "../config";
import { db, delay, matches, nextId, paginate } from "../mock/db";
import type { ListParams, PackageInput, Paginated, TourPackage } from "../types";

export interface PackageListParams extends ListParams {
  category?: string;
  destination?: string;
  status?: string;
}

export const packageService = {
  /** GET /packages?page&limit&search&category&destination&status&sort */
  async list(params: PackageListParams = {}): Promise<Paginated<TourPackage>> {
    if (USE_MOCK) {
      let items = db.packages.filter(
        (p) =>
          matches(`${p.title} ${p.destination}`, params.search) &&
          (!params.category || params.category === "all" || p.category === params.category) &&
          (!params.destination || params.destination === "all" || p.destination === params.destination) &&
          (!params.status || params.status === "all" || p.status === params.status),
      );
      items = [...items].sort((a, b) => b.id - a.id);
      return delay(paginate(items, params));
    }
    const res = await http.get<TourPackage[]>("/packages", params as unknown as Record<string, unknown>);
    return { items: res.data, meta: res.meta! };
  },

  /** GET /packages/:id */
  async get(id: number): Promise<TourPackage> {
    if (USE_MOCK) {
      const p = db.packages.find((x) => x.id === id);
      if (!p) throw new Error("Package not found.");
      return delay(p);
    }
    return (await http.get<TourPackage>(`/packages/${id}`)).data;
  },

  /** POST /packages */
  async create(input: PackageInput): Promise<TourPackage> {
    if (USE_MOCK) {
      const now = new Date().toISOString();
      const p: TourPackage = { ...input, id: nextId(db.packages), createdAt: now, updatedAt: now };
      db.packages.push(p);
      return delay(p);
    }
    return (await http.post<TourPackage>("/packages", input)).data;
  },

  /** PUT /packages/:id */
  async update(id: number, input: PackageInput): Promise<TourPackage> {
    if (USE_MOCK) {
      const i = db.packages.findIndex((x) => x.id === id);
      if (i < 0) throw new Error("Package not found.");
      db.packages[i] = { ...db.packages[i], ...input, updatedAt: new Date().toISOString() };
      return delay(db.packages[i]);
    }
    return (await http.put<TourPackage>(`/packages/${id}`, input)).data;
  },

  /** DELETE /packages/:id */
  async remove(id: number): Promise<void> {
    if (USE_MOCK) {
      db.packages = db.packages.filter((x) => x.id !== id);
      await delay(null, 250);
      return;
    }
    await http.delete(`/packages/${id}`);
  },

  /** POST /packages/:id/duplicate - backend returns the new draft copy */
  async duplicate(id: number): Promise<TourPackage> {
    if (USE_MOCK) {
      const src = db.packages.find((x) => x.id === id);
      if (!src) throw new Error("Package not found.");
      const now = new Date().toISOString();
      const copy: TourPackage = {
        ...structuredClone(src),
        id: nextId(db.packages),
        title: `${src.title} (Copy)`,
        slug: `${src.slug}-copy-${Date.now().toString(36)}`,
        status: "draft",
        createdAt: now,
        updatedAt: now,
      };
      db.packages.push(copy);
      return delay(copy);
    }
    return (await http.post<TourPackage>(`/packages/${id}/duplicate`)).data;
  },
};
