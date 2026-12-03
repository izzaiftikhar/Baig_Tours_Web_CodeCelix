import { http } from "../api";
import { USE_MOCK } from "../config";
import { db, delay, nextId } from "../mock/db";
import type { GalleryItem } from "../types";

export interface GalleryCreateInput {
  title: string;
  category: string;
  type: "image" | "video";
  url: string;
  publicId?: string;
}

export const galleryService = {
  /** GET /gallery?category&type */
  async list(params: { category?: string; type?: string } = {}): Promise<GalleryItem[]> {
    if (USE_MOCK) {
      const items = db.gallery
        .filter((g) => (!params.category || params.category === "all" || g.category === params.category) && (!params.type || params.type === "all" || g.type === params.type))
        .sort((a, b) => b.id - a.id);
      return delay(items);
    }
    return (await http.get<GalleryItem[]>("/gallery", params)).data;
  },

  /** POST /gallery  (after the file was uploaded via POST /uploads) */
  async create(input: GalleryCreateInput): Promise<GalleryItem> {
    if (USE_MOCK) {
      const item: GalleryItem = { ...input, id: nextId(db.gallery), createdAt: new Date().toISOString() };
      db.gallery.push(item);
      return delay(item, 150);
    }
    return (await http.post<GalleryItem>("/gallery", input)).data;
  },

  /** DELETE /gallery/:id */
  async remove(id: number): Promise<void> {
    if (USE_MOCK) {
      db.gallery = db.gallery.filter((g) => g.id !== id);
      await delay(null, 200);
      return;
    }
    await http.delete(`/gallery/${id}`);
  },

  /** Gallery categories. The SRS fixes three; "Create Categories" needs a backend endpoint (GET/POST /gallery/categories). */
  async categories(): Promise<string[]> {
    if (USE_MOCK) return delay([...new Set([...["Domestic Tours", "International Tours", "Customer Memories"], ...db.gallery.map((g) => g.category)])], 50);
    return (await http.get<string[]>("/gallery/categories")).data;
  },

  async createCategory(name: string): Promise<string> {
    if (USE_MOCK) return delay(name, 150);
    await http.post("/gallery/categories", { name });
    return name;
  },
};
