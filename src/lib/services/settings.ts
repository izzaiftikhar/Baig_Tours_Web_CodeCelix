import { http } from "../api";
import { USE_MOCK } from "../config";
import { db, delay } from "../mock/db";
import type { WebsiteSettings } from "../types";

export const settingsService = {
  /** GET /settings */
  async get(): Promise<WebsiteSettings> {
    if (USE_MOCK) return delay(db.settings);
    return (await http.get<WebsiteSettings>("/settings")).data;
  },

  /** PUT /settings */
  async update(input: WebsiteSettings): Promise<WebsiteSettings> {
    if (USE_MOCK) {
      db.settings = structuredClone(input);
      return delay(db.settings);
    }
    return (await http.put<WebsiteSettings>("/settings", input)).data;
  },
};
