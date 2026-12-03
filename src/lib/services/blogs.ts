import { http } from "../api";
import { USE_MOCK } from "../config";
import { db, delay, matches, nextId, paginate } from "../mock/db";
import type { BlogInput, BlogPost, ListParams, Paginated } from "../types";

export const blogService = {
  /** GET /blogs?page&limit&search&category&status */
  async list(params: ListParams & { category?: string; status?: string } = {}): Promise<Paginated<BlogPost>> {
    if (USE_MOCK) {
      const items = db.blogs
        .filter(
          (b) =>
            matches(`${b.title} ${b.author}`, params.search) &&
            (!params.category || params.category === "all" || b.category === params.category) &&
            (!params.status || params.status === "all" || b.status === params.status),
        )
        .sort((a, b) => b.id - a.id);
      return delay(paginate(items, params));
    }
    const res = await http.get<BlogPost[]>("/blogs", params);
    return { items: res.data, meta: res.meta! };
  },

  /** GET /blogs/:id */
  async get(id: number): Promise<BlogPost> {
    if (USE_MOCK) {
      const b = db.blogs.find((x) => x.id === id);
      if (!b) throw new Error("Blog post not found.");
      return delay(b);
    }
    return (await http.get<BlogPost>(`/blogs/${id}`)).data;
  },

  /** POST /blogs */
  async create(input: BlogInput): Promise<BlogPost> {
    if (USE_MOCK) {
      const now = new Date().toISOString();
      const b: BlogPost = { ...input, id: nextId(db.blogs), createdAt: now, updatedAt: now };
      db.blogs.push(b);
      return delay(b);
    }
    return (await http.post<BlogPost>("/blogs", input)).data;
  },

  /** PUT /blogs/:id */
  async update(id: number, input: BlogInput): Promise<BlogPost> {
    if (USE_MOCK) {
      const i = db.blogs.findIndex((x) => x.id === id);
      if (i < 0) throw new Error("Blog post not found.");
      db.blogs[i] = { ...db.blogs[i], ...input, updatedAt: new Date().toISOString() };
      return delay(db.blogs[i]);
    }
    return (await http.put<BlogPost>(`/blogs/${id}`, input)).data;
  },

  /** DELETE /blogs/:id */
  async remove(id: number): Promise<void> {
    if (USE_MOCK) {
      db.blogs = db.blogs.filter((x) => x.id !== id);
      await delay(null, 250);
      return;
    }
    await http.delete(`/blogs/${id}`);
  },
};
