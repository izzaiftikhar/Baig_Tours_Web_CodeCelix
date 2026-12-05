// Single place where the site talks to data.
// - NEXT_PUBLIC_API_URL set  -> calls the Express API (/api/v1) and unwraps its response envelope.
// - NEXT_PUBLIC_API_URL empty -> serves sample data from ./mock-data so the site runs on its own.
// Keys are snake_case end-to-end.
import * as navigation from 'next/navigation';
import * as mock from './mock-data';
import type { ApiResponse, PublicBooking, BookingInput, Category, PublicDashboardStats, Destination, GalleryCategory, PublicGalleryItem, Inquiry, InquiryInput, Pagination, PublicReview, PublicBlog, SiteSettings, Tour, TourQuery } from './types';
import { API_BASE_URL, TOKEN_KEY, USER_KEY } from './config';

const API = (process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/$/, '');
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true" || !API;

export class ApiError extends Error {
  constructor(message: string, public status = 500, public errors: { field: string; message: string }[] = []) { super(message); }
  get messages() { return this.errors.length ? this.errors.map((e) => e.message) : [this.message]; }
}

// `unstable_rethrow` ships in Next 15+; on Next 14 rethrow Next's
// control-flow signals manually so the framework can react to them.
function rethrowNextSignal(err: unknown): void {
  const rethrow = (navigation as { unstable_rethrow?: (e: unknown) => void }).unstable_rethrow;
  if (typeof rethrow === 'function') { rethrow(err); return; }
  if (typeof err === 'object' && err !== null) {
    const { name, digest } = err as { name?: unknown; digest?: unknown };
    // Next 14 has no `unstable_rethrow`; `DynamicServerError` does NOT set
    // `name` — its discriminator is `digest === 'DYNAMIC_SERVER_USAGE'`.
    // (no-store fetch during static generation -> render dynamically)
    if (name === 'DynamicServerError' || digest === 'DYNAMIC_SERVER_USAGE') throw err;
    if (typeof digest === 'string' &&
        (digest === 'NEXT_NOT_FOUND' || digest.startsWith('NEXT_REDIRECT') || digest.startsWith('NEXT_HTTP_ERROR_FALLBACK'))) throw err;
  }
}

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<ApiResponse<T>> {
  let res: Response;
  try {
    res = await fetch(API + path, {
      ...init, cache: 'no-store',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
  } catch (err) {
    rethrowNextSignal(err);
    throw new ApiError(err instanceof Error ? `Could not reach API: ${err.message}` : 'Could not reach API', 0);
  }
  const json = (await res.json().catch(() => null)) as ApiResponse<T> | null;
  if (!res.ok || !json?.success) throw new ApiError(json?.message ?? 'Request failed', res.status, json?.errors);
  return json;
}
const qs = (o: Record<string, unknown>) => {
  const p = new URLSearchParams();
  Object.entries(o).forEach(([k, v]) => { if (v !== undefined && v !== '' && v !== false && v !== null) p.set(k, String(v)); });
  const s = p.toString();
  return s ? `?${s}` : '';
};
const body = (b: unknown) => JSON.stringify(b);
const wait = <T>(v: T) => Promise.resolve(v);

/* ---------- Public ---------- */
export async function getTours(q: TourQuery = {}): Promise<{ tours: Tour[]; pagination?: Pagination }> {
  if (!USE_MOCK) {
    const apiQuery = { ...q, minPrice: q.min_price, maxPrice: q.max_price, tourType: q.tour_type, departureDate: q.departure_date };
    delete (apiQuery as Record<string, unknown>).min_price;
    delete (apiQuery as Record<string, unknown>).max_price;
    delete (apiQuery as Record<string, unknown>).tour_type;
    delete (apiQuery as Record<string, unknown>).departure_date;
    const r = await request<Tour[]>('/tours' + qs(apiQuery));
    return { tours: r.data, pagination: r.pagination };
  }
  let l = mock.tours.filter((t) => t.is_active);
  const lc = (s: string) => s.toLowerCase(), price = (t: Tour) => t.discount_price ?? t.price;
  if (q.destination) l = l.filter((t) => t.destination_slug === q.destination);
  if (q.category) l = l.filter((t) => t.category_slug === q.category);
  if (q.tour_type) l = l.filter((t) => t.tour_type === q.tour_type);
  if (q.search) l = l.filter((t) => lc(t.title).includes(lc(q.search!)));
  if (q.min_price) l = l.filter((t) => price(t) >= q.min_price!);
  if (q.max_price) l = l.filter((t) => price(t) <= q.max_price!);
  if (q.featured) l = l.filter((t) => t.is_featured);
  if (q.upcoming) l = l.filter((t) => t.departure_date >= new Date().toISOString().slice(0, 10));
  if (q.sort === 'price_asc') l = [...l].sort((a, b) => price(a) - price(b));
  if (q.sort === 'price_desc') l = [...l].sort((a, b) => price(b) - price(a));
  if (q.sort === 'date') l = [...l].sort((a, b) => a.departure_date.localeCompare(b.departure_date));
  const limit = q.limit ?? 12, page = q.page ?? 1;
  return { tours: l.slice((page - 1) * limit, page * limit), pagination: { current_page: page, total_pages: Math.max(1, Math.ceil(l.length / limit)), total_items: l.length, limit } };
}
export async function getTour(slug: string): Promise<Tour | null> {
  if (!USE_MOCK) { try { return (await request<Tour>(`/tours/${slug}`)).data; } catch (e) { if (e instanceof ApiError && e.status === 404) return null; throw e; } }
  const t = mock.tours.find((x) => x.slug === slug);
  return t ? { ...t, reviews: mock.reviews.filter((r) => r.tour_id === t.id && r.status === 'approved') } : null;
}
export async function getDestinations(): Promise<Destination[]> { return USE_MOCK ? wait(mock.destinations) : (await request<Destination[]>('/destinations')).data; }
export async function getCategories(): Promise<Category[]> { return USE_MOCK ? wait(mock.categories) : (await request<Category[]>('/categories')).data; }
export async function getFeaturedReviews(): Promise<PublicReview[]> {
  if (USE_MOCK) return wait(mock.reviews.filter((r) => r.status === 'approved' && r.is_featured));
  try { return (await request<PublicReview[]>('/reviews?featured=true')).data; } catch (e) { rethrowNextSignal(e); return []; }
}
export async function getGallery(category?: GalleryCategory): Promise<PublicGalleryItem[]> {
  return USE_MOCK ? wait(mock.gallery.filter((g) => !category || g.category === category)) : (await request<PublicGalleryItem[]>('/gallery' + qs({ category }))).data;
}
export async function getBlogs(): Promise<PublicBlog[]> {
  if (USE_MOCK) return [];
  try { return (await request<PublicBlog[]>('/blogs?limit=100')).data; }
  catch (e) { rethrowNextSignal(e); return []; }
}
export async function getBlog(slug: string): Promise<PublicBlog | null> {
  if (USE_MOCK) return null;
  try { return (await request<PublicBlog>(`/blogs/${encodeURIComponent(slug)}`)).data; }
  catch (e) { if (e instanceof ApiError && e.status === 404) return null; rethrowNextSignal(e); return null; }
}

export async function getSettings(): Promise<SiteSettings> {
  const normalize = (raw: Record<string, unknown>): SiteSettings => {
    let social: Record<string, string> = {};

    if (typeof raw.social === 'string') {
      try {
        social = JSON.parse(raw.social) as Record<string, string>;
      } catch {
        social = {};
      }
    } else if (raw.social && typeof raw.social === 'object') {
      social = raw.social as Record<string, string>;
    }

    const clean = (value: unknown) =>
      typeof value === 'string' ? value.trim() : '';

    const whatsapp = clean(
      raw.whatsappNumber ?? raw.whatsapp_number ?? raw.whatsapp
    ).replace(/\D/g, '');

    return {
      ...Object.fromEntries(
        Object.entries(raw).map(([key, value]) => [
          key,
          typeof value === 'string' ? value : JSON.stringify(value ?? ''),
        ])
      ),
      whatsapp,
      phone: clean(raw.phone ?? raw.phone_number),
      email: clean(raw.email ?? raw.support_email),
      facebook: clean(social.facebook ?? raw.facebook),
      instagram: clean(social.instagram ?? raw.instagram),
      tiktok: clean(social.tiktok ?? raw.tiktok),
      youtube: clean(social.youtube ?? raw.youtube),
      twitter: clean(social.twitter ?? raw.twitter),
    };
  };

  if (USE_MOCK) return normalize(mock.settings as Record<string, unknown>);

  try {
    const raw = (await request<Record<string, unknown>>('/settings')).data;
    return normalize(raw);
  } catch (e) {
    rethrowNextSignal(e);
    return {};
  }
}

export async function createBooking(input: BookingInput): Promise<PublicBooking> {
  if (!USE_MOCK) return (await request<PublicBooking>('/bookings', { method: 'POST', body: body(input) })).data;
  const t = mock.tours.find((x) => x.id === input.tour_id);
  if (!t) throw new ApiError('Tour not found', 404);
  if (input.adults_count + input.children_count > t.available_seats) throw new ApiError('Not enough seats', 400, [{ field: 'adults_count', message: `Only ${t.available_seats} seats are left.` }]);
  const b: PublicBooking = { ...input, id: mock.bookings.length + 1, booking_code: `BT-${1001 + mock.bookings.length}`, tour_title: t.title, total_amount: (t.discount_price ?? t.price) * (input.adults_count + input.children_count * 0.5), booking_status: 'pending', payment_status: 'unpaid', created_at: new Date().toISOString() };
  mock.bookings.push(b);
  return b;
}
export async function createInquiry(input: InquiryInput): Promise<void> {
  if (!USE_MOCK) { await request('/inquiries', { method: 'POST', body: body(input) }); return; }
  mock.inquiries.push({ ...input, id: mock.inquiries.length + 1, status: 'unread', created_at: new Date().toISOString() });
}
export async function createReview(input: { tour_id: number; customer_name: string; rating: number; review_text: string }): Promise<void> {
  if (!USE_MOCK) { await request('/reviews', { method: 'POST', body: body(input) }); return; }
  mock.reviews.push({ ...input, id: mock.reviews.length + 1, is_featured: false, status: 'pending', created_at: new Date().toISOString() });
}

/* ---------- Admin (token required) ---------- */
export async function login(email: string, password: string): Promise<string> {
  if (!USE_MOCK) { const r = await request<{ token: string }>('/auth/login', { method: 'POST', body: body({ email, password }) }); return r.data.token; }
  if (email === 'admin@baigtours.pk' && password === 'admin123') return 'mock-token';
  throw new ApiError('Invalid email or password', 401);
}
export async function getDashboardStats(token: string): Promise<PublicDashboardStats> {
  if (!USE_MOCK) return (await request<PublicDashboardStats>('/admin/dashboard-stats', {}, token)).data;
  return { total_packages: mock.tours.length, total_bookings: mock.bookings.length, pending_count: mock.bookings.filter((b) => b.booking_status === 'pending').length, total_revenue: mock.bookings.filter((b) => b.payment_status === 'paid').reduce((s, b) => s + b.total_amount, 0), monthly_trends: [] };
}
export async function getBookings(token: string, params: { status?: string; search?: string; page?: number } = {}): Promise<PublicBooking[]> {
  return USE_MOCK ? wait([...mock.bookings]) : (await request<PublicBooking[]>('/bookings' + qs(params), {}, token)).data;
}
export async function updateBooking(token: string, id: number, patch: { booking_status?: PublicBooking['booking_status']; payment_status?: PublicBooking['payment_status'] }): Promise<void> {
  if (!USE_MOCK) { await request(`/bookings/${id}/status`, { method: 'PATCH', body: body(patch) }, token); return; }
  const b = mock.bookings.find((x) => x.id === id); if (b) Object.assign(b, patch);
}
export async function getReviews(token: string): Promise<PublicReview[]> {
  return USE_MOCK ? wait([...mock.reviews]) : (await request<PublicReview[]>('/reviews?status=all', {}, token)).data;
}
export async function updateReview(token: string, id: number, patch: { status?: PublicReview['status']; is_featured?: boolean }): Promise<void> {
  if (!USE_MOCK) { await request(`/reviews/${id}/status`, { method: 'PATCH', body: body(patch) }, token); return; }
  const r = mock.reviews.find((x) => x.id === id); if (r) Object.assign(r, patch);
}
export async function getInquiries(token: string): Promise<Inquiry[]> {
  return USE_MOCK ? wait([...mock.inquiries]) : (await request<Inquiry[]>('/inquiries', {}, token)).data;
}


/* ---------- Shared admin HTTP client ---------- */
function readStoredToken(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return window.localStorage.getItem(TOKEN_KEY) || undefined;
}
async function adminRequest<T>(method: string, path: string, payload?: unknown): Promise<{ data: T; meta?: ApiResponse<T>["meta"]; pagination?: Pagination }> {
  const headers: Record<string, string> = {};
  const token = readStoredToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let bodyValue: BodyInit | undefined;
  if (payload instanceof FormData) bodyValue = payload;
  else if (payload !== undefined) { headers["Content-Type"] = "application/json"; bodyValue = JSON.stringify(payload); }
  const response = await fetch(`${API || API_BASE_URL}${path}`, { method, headers, body: bodyValue, cache: "no-store" });
  const json = await response.json().catch(() => null) as ApiResponse<T> | null;
  if (!response.ok || !json?.success) throw new ApiError(json?.message || `Request failed (${response.status})`, response.status, json?.errors);
  return { data: json.data, meta: json.meta, pagination: json.pagination };
}
export const http = {
  get: <T>(path: string, params?: Record<string, unknown>) => adminRequest<T>("GET", path + (params && Object.keys(params).length ? `?${new URLSearchParams(Object.entries(params).filter(([,v]) => v !== undefined && v !== "").map(([k,v]) => [k, String(v)]))}` : "")),
  post: <T = unknown>(path: string, payload?: unknown) => adminRequest<T>("POST", path, payload),
  put: <T = unknown>(path: string, payload?: unknown) => adminRequest<T>("PUT", path, payload),
  patch: <T = unknown>(path: string, payload?: unknown) => adminRequest<T>("PATCH", path, payload),
  delete: <T = unknown>(path: string) => adminRequest<T>("DELETE", path),
  upload: <T>(path: string, payload: FormData) => adminRequest<T>("POST", path, payload),
};
export function getToken(): string | null { return typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_KEY); }
export function setSession(token: string, user: unknown): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}
export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

