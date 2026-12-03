/* Shared admin UI models (camelCase) and public API models (snake_case). */
export type SeoFields = { metaTitle: string; metaDescription: string; keywords: string; canonicalUrl?: string };
export type MediaAsset = { url: string; publicId?: string; type: "image" | "video" };
export type ItineraryEntry = { day: number; title: string; description: string; activities?: string[] };
export type TourPackage = {
  id: number; title: string; slug: string; category: string; destination: string;
  tourType: "Domestic" | "International"; price: number; discountPrice: number | null;
  durationDays: number; durationNights: number; availableSeats: number;
  departureDate: string; returnDate: string; pickupLocation: string; hotelInfo: string;
  transportDetails: string; mealsIncluded: string; description: string; highlights: string[];
  included: string[]; excluded: string[]; itinerary: ItineraryEntry[];
  faqs: { question: string; answer: string }[]; featuredImage: MediaAsset | null;
  gallery: MediaAsset[]; videos: MediaAsset[]; isFeatured: boolean;
  status: "draft" | "published"; seo: SeoFields; createdAt: string; updatedAt: string;
};
export type PackageInput = Omit<TourPackage, "id" | "createdAt" | "updatedAt">;
export type BlogPost = {
  id: number; title: string; slug: string; featuredImage: MediaAsset | null; excerpt: string;
  content: string; author: string; category: string; tags: string[];
  status: "draft" | "published"; seo: SeoFields; publishedAt: string | null;
  createdAt: string; updatedAt: string;
};
export type BlogInput = Omit<BlogPost, "id" | "createdAt" | "updatedAt">;
export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";
export type PaymentStatus = "Unpaid" | "Partially Paid" | "Paid" | "Refunded";
export type Booking = {
  id: number; reference: string; packageId: number; packageName: string; fullName: string;
  phone: string; whatsapp?: string; email: string; cnicPassport?: string; city: string;
  adults: number; children: number; preferredTravelDate: string; specialRequests?: string;
  status: BookingStatus; paymentStatus: PaymentStatus; totalAmount: number; paidAmount: number;
  customerId: number; createdAt: string; updatedAt: string;
};
export type BookingUpdateInput = { status?: BookingStatus; paymentStatus?: PaymentStatus; paidAmount?: number; adminNote?: string };
export type Customer = { id: number; name: string; city: string; phone: string; email: string; totalBookings: number; totalSpent: number; createdAt: string };
export type CustomerDetail = Customer & { bookings: Booking[] };
export type ReviewStatus = "Pending" | "Approved" | "Rejected";
export type Review = { id: number; customerName: string; tourName: string; packageId: number; rating: number; comment: string; status: ReviewStatus; createdAt: string };
export type GalleryItem = { id: number; title: string; category: string; type: "image" | "video"; url: string; publicId?: string; createdAt: string };
export type SocialLinks = { facebook: string; instagram: string; tiktok: string; youtube: string; twitter: string };
export type WebsiteSettings = { companyName: string; logo: MediaAsset | null; favicon: MediaAsset | null; address: string; phone: string; email: string; whatsappNumber: string; social: SocialLinks; footerContent: string; googleMapsEmbed: string; seo: SeoFields };
export type AdminUser = { id: number; name: string; email: string; role: "super_admin" | "admin" | string };
export type LoginPayload = { email: string; password: string };
export type LoginResult = { token: string; user: AdminUser };
export type AdminNotification = { id: number; type: "booking" | "review" | "inquiry" | string; title: string; message: string; isRead: boolean; createdAt: string; link?: string };
export type DashboardStats = {
  totalPackages: number; totalBookings: number; pendingBookings: number; completedBookings: number;
  totalRevenue: number; customerCount: number; totalReviews: number; pendingReviews: number;
  monthlyBookings: { month: string; bookings: number }[]; monthlyRevenue: { month: string; revenue: number }[];
  popularDestinations: { destination: string; bookings: number }[]; recentBookings: Booking[];
};
export type ListParams = { page?: number; limit?: number; search?: string; sort?: string };
export type Paginated<T> = { items: T[]; meta: { page: number; limit: number; total: number; totalPages: number } };
export const TOUR_CATEGORIES = ["Family Tours", "Group Tours", "Honeymoon Tours", "Weekend Tours", "Student Tours", "Corporate Tours", "International Tours"] as const;
export const BLOG_CATEGORIES = ["Travel Articles", "Visa Guides", "Travel Tips", "Tour Guides", "Destinations"] as const;
export const BOOKING_STATUSES: BookingStatus[] = ["Pending", "Confirmed", "Completed", "Cancelled"];
export const PAYMENT_STATUSES: PaymentStatus[] = ["Unpaid", "Partially Paid", "Paid", "Refunded"];
export const REVIEW_STATUSES: ReviewStatus[] = ["Pending", "Approved", "Rejected"];
export const DESTINATIONS = {
  Pakistan: ["Hunza", "Skardu", "Fairy Meadows", "Swat", "Naran", "Kaghan", "Murree", "Neelum Valley", "Chitral", "Lahore", "Islamabad", "Karachi"],
  International: ["Turkey", "Dubai", "Thailand", "Azerbaijan", "Saudi Arabia", "Malaysia", "Maldives", "United Kingdom", "Europe"]
} as const;
export const ALL_DESTINATIONS: readonly string[] = [...DESTINATIONS.Pakistan, ...DESTINATIONS.International];

/* Public API contract types */
export type Pagination = { current_page: number; total_pages: number; total_items: number; limit: number };
export type ApiResponse<T> = { success: boolean; status_code?: number; statusCode?: number; message: string; data: T; pagination?: Pagination; errors?: { field: string; message: string }[]; meta?: { page: number; limit: number; total: number; totalPages: number } };
export type Destination = { id: number; name: string; slug: string; country: "Pakistan" | "International"; image_url?: string; description?: string; is_popular: boolean };
export type Category = { id: number; name: string; slug: string; description?: string; icon_url?: string };
export type ItineraryDay = { day_number: number; title: string; description: string; activities?: string[] };
export type TourType = "Group" | "Private" | "Family" | "Honeymoon";
export type Tour = { id: number; title: string; slug: string; category_id: number; category_name: string; category_slug: string; destination_id: number; destination_name: string; destination_slug: string; price: number; discount_price: number | null; duration: string; tour_type: TourType; available_seats: number; departure_date: string; return_date: string; pickup_location: string; hotel_info: string; transport_info: string; meals: string; description: string; highlights: string[]; included: string[]; excluded: string[]; faqs: { question: string; answer: string }[]; featured_image: string; gallery_images: string[]; is_featured: boolean; is_active: boolean; itinerary?: ItineraryDay[]; reviews?: PublicReview[] };
export type TourQuery = { page?: number; limit?: number; destination?: string; category?: string; min_price?: number; max_price?: number; duration?: string; tour_type?: string; departure_date?: string; search?: string; sort?: string; featured?: boolean; upcoming?: boolean };
export type BookingInput = { tour_id: number; full_name: string; phone: string; whatsapp?: string; email: string; cnic_passport: string; city: string; adults_count: number; children_count: number; special_requests?: string };
export type PublicBooking = BookingInput & { id: number; booking_code: string; tour_title?: string; total_amount: number; booking_status: "pending" | "confirmed" | "cancelled" | "completed"; payment_status: "unpaid" | "partially_paid" | "paid"; admin_notes?: string; created_at: string };
export type PublicReview = { id: number; tour_id: number; customer_name: string; rating: number; review_text: string; is_featured: boolean; status: "pending" | "approved" | "rejected"; created_at: string };
export type InquiryInput = { name: string; email: string; phone?: string; subject: string; message: string };
export type Inquiry = InquiryInput & { id: number; status: "unread" | "read" | "responded"; created_at: string };
export type GalleryCategory = "Domestic Tours" | "International Tours" | "Customer Memories";
export type PublicGalleryItem = { id: number; title: string; media_type: "image" | "video"; media_url: string; category: GalleryCategory };
export type SiteSettings = Record<string, string>;
export type PublicDashboardStats = { total_packages: number; total_bookings: number; pending_count: number; total_revenue: number; monthly_trends: { month: string; bookings: number }[] };
export type PublicBlog = { id: number; title: string; slug: string; author_name?: string; featured_image?: string | null; content: string; category?: string | null; tags?: string[] | string; meta_title?: string | null; meta_description?: string | null; is_published?: boolean | number; created_at: string; updated_at?: string };
