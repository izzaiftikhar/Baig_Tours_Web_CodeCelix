/**
 * DEMO DATA - placeholder only. Replace with real data from the API
 * (set NEXT_PUBLIC_USE_MOCK=false). Names, phone numbers, prices and images
 * below are invented for UI development.
 */
import type {
  AdminNotification,
  BlogPost,
  Booking,
  Customer,
  GalleryItem,
  Review,
  SeoFields,
  TourPackage,
  WebsiteSettings,
} from "../types";

const seo = (t: string): SeoFields => ({
  metaTitle: `${t} | Baig Tours`,
  metaDescription: `Book ${t} with Baig Tours Pakistan.`,
  keywords: `${t.toLowerCase()}, baig tours, pakistan tours`,
});

const img = (seed: string) => ({
  url: `https://picsum.photos/seed/${seed}/800/500`,
  publicId: `demo/${seed}`,
  type: "image" as const,
});

function pkg(
  id: number,
  title: string,
  category: string,
  destination: string,
  tourType: "Domestic" | "International",
  price: number,
  discount: number | null,
  days: number,
  seats: number,
  dep: string,
  ret: string,
): TourPackage {
  return {
    id,
    title,
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    category,
    destination,
    tourType,
    price,
    discountPrice: discount,
    durationDays: days,
    durationNights: days - 1,
    availableSeats: seats,
    departureDate: dep,
    returnDate: ret,
    pickupLocation: "Lahore - Baig Tours Office",
    hotelInfo: "3-star hotels, twin sharing (demo text)",
    transportDetails: "AC Coaster / Hiace with experienced driver (demo text)",
    mealsIncluded: "Breakfast & Dinner",
    description: `Experience ${destination} with a carefully planned ${days}-day tour. (Demo description - replace with real content.)`,
    highlights: ["Scenic sightseeing", "Local cuisine", "Professional tour guide"],
    included: ["Transport", "Hotel accommodation", "Breakfast & dinner", "Tour guide"],
    excluded: ["Personal expenses", "Lunch", "Entry tickets"],
    itinerary: Array.from({ length: Math.min(days, 4) }, (_, i) => ({
      day: i + 1,
      title: i === 0 ? "Departure & arrival" : `Exploring ${destination} - Day ${i + 1}`,
      description: "Demo itinerary text. Replace with the real day-by-day plan.",
    })),
    faqs: [{ question: "Is the tour suitable for families?", answer: "Yes, demo answer." }],
    featuredImage: img(`pkg${id}`),
    gallery: [img(`pkg${id}a`), img(`pkg${id}b`)],
    videos: [],
    isFeatured: id % 3 === 1,
    status: id === 8 ? "draft" : "published",
    seo: seo(title),
    createdAt: "2026-09-01T09:00:00.000Z",
    updatedAt: "2026-10-15T09:00:00.000Z",
  };
}

export const packages: TourPackage[] = [
  pkg(1, "Hunza Valley Family Tour", "Family Tours", "Hunza", "Domestic", 65000, 59000, 7, 18, "2026-12-20", "2026-12-26"),
  pkg(2, "Skardu & Deosai Adventure", "Group Tours", "Skardu", "Domestic", 72000, null, 8, 12, "2027-01-10", "2027-01-17"),
  pkg(3, "Fairy Meadows Weekend Escape", "Weekend Tours", "Fairy Meadows", "Domestic", 28000, 25000, 3, 20, "2026-12-12", "2026-12-14"),
  pkg(4, "Swat Kalam Honeymoon Special", "Honeymoon Tours", "Swat", "Domestic", 48000, null, 4, 8, "2026-12-05", "2026-12-08"),
  pkg(5, "Turkey Istanbul & Cappadocia", "International Tours", "Turkey", "International", 395000, 369000, 9, 14, "2027-02-14", "2027-02-22"),
  pkg(6, "Dubai Family Holiday", "Family Tours", "Dubai", "International", 185000, 175000, 5, 25, "2026-12-28", "2027-01-01"),
  pkg(7, "Thailand Student Group Tour", "Student Tours", "Thailand", "International", 210000, null, 7, 30, "2027-03-05", "2027-03-11"),
  pkg(8, "Azerbaijan Baku Corporate Trip", "Corporate Tours", "Azerbaijan", "International", 260000, 245000, 6, 16, "2027-03-20", "2027-03-25"),
];

const names: [string, string, string][] = [
  ["Ali Raza", "Lahore", "0300-1234501"],
  ["Sana Malik", "Islamabad", "0301-2345602"],
  ["Usman Tariq", "Faisalabad", "0302-3456703"],
  ["Ayesha Khan", "Karachi", "0303-4567804"],
  ["Hamza Sheikh", "Multan", "0304-5678905"],
  ["Fatima Noor", "Lahore", "0305-6789006"],
  ["Bilal Ahmed", "Rawalpindi", "0306-7890107"],
  ["Zainab Iqbal", "Sialkot", "0307-8901208"],
  ["Omar Farooq", "Lahore", "0308-9012309"],
  ["Hira Aslam", "Gujranwala", "0309-0123410"],
];

export const customers: Customer[] = names.map(([name, city, phone], i) => ({
  id: i + 1,
  name,
  city,
  phone,
  email: `${name.toLowerCase().replace(/\s/g, ".")}@example.com`,
  totalBookings: 0,
  totalSpent: 0,
  createdAt: new Date(Date.UTC(2026, 5 + (i % 5), 3 + i)).toISOString(),
}));

const statuses: Booking["status"][] = ["Pending", "Confirmed", "Completed", "Cancelled", "Confirmed", "Pending", "Completed", "Confirmed"];
const payStatuses: Booking["paymentStatus"][] = ["Unpaid", "Partially Paid", "Paid", "Refunded", "Paid", "Unpaid", "Paid", "Partially Paid"];

export const bookings: Booking[] = Array.from({ length: 24 }, (_, i): Booking => {
  const c = customers[i % customers.length];
  const p = packages[i % packages.length];
  const adults = 1 + (i % 4);
  const children = i % 3;
  const unit = p.discountPrice ?? p.price;
  const total = unit * adults + Math.round(unit * 0.5) * children;
  const status = statuses[i % statuses.length];
  const pay = payStatuses[i % payStatuses.length];
  const paid = pay === "Paid" ? total : pay === "Partially Paid" ? Math.round(total * 0.4) : 0;
  const created = new Date(Date.UTC(2026, 4 + Math.floor(i / 3), 2 + ((i * 3) % 25), 9, 30)).toISOString();
  return {
    id: i + 1,
    reference: `BT-2026-${String(i + 1).padStart(4, "0")}`,
    packageId: p.id,
    packageName: p.title,
    fullName: c.name,
    phone: c.phone,
    whatsapp: c.phone,
    email: c.email,
    cnicPassport: i % 2 === 0 ? `3520${String(1000000 + i * 7919).slice(0, 7)}1` : undefined,
    city: c.city,
    adults,
    children,
    preferredTravelDate: p.departureDate,
    specialRequests: i % 4 === 0 ? "Vegetarian meals please (demo)." : undefined,
    status,
    paymentStatus: pay,
    totalAmount: total,
    paidAmount: paid,
    customerId: c.id,
    createdAt: created,
    updatedAt: created,
  };
});

// derive customer aggregates from bookings
customers.forEach((c) => {
  const mine = bookings.filter((b) => b.customerId === c.id && b.status !== "Cancelled");
  c.totalBookings = bookings.filter((b) => b.customerId === c.id).length;
  c.totalSpent = mine.reduce((s, b) => s + b.paidAmount, 0);
});

export const blogs: BlogPost[] = [
  ["Top 10 Places to Visit in Hunza", "Travel Articles", "Ayesha Raza"],
  ["Complete Turkey Visa Guide for Pakistanis", "Visa Guides", "Baig Tours Team"],
  ["Fairy Meadows Trek: What to Pack", "Travel Tips", "Hamza Baig"],
  ["Skardu in Winter: Is It Worth It?", "Tour Guides", "Ayesha Raza"],
  ["Dubai Visa Requirements 2027", "Visa Guides", "Baig Tours Team"],
].map(([title, category, author], i): BlogPost => ({
  id: i + 1,
  title,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  featuredImage: img(`blog${i + 1}`),
  excerpt: "Demo excerpt - replace with the real summary.",
  content: "<p>Demo blog content. Replace with real article content.</p>",
  author,
  category,
  tags: ["travel", "pakistan"],
  status: i === 4 ? "draft" : "published",
  seo: seo(title),
  publishedAt: i === 4 ? null : new Date(Date.UTC(2026, 8 + (i % 3), 5 + i)).toISOString(),
  createdAt: new Date(Date.UTC(2026, 8, 1 + i)).toISOString(),
  updatedAt: new Date(Date.UTC(2026, 9, 1 + i)).toISOString(),
}));

const galleryCats = ["Domestic Tours", "International Tours", "Customer Memories"];
export const gallery: GalleryItem[] = Array.from({ length: 12 }, (_, i): GalleryItem => ({
  id: i + 1,
  title: `Gallery item ${i + 1}`,
  category: galleryCats[i % 3],
  type: "image",
  url: `https://picsum.photos/seed/gal${i + 1}/600/450`,
  publicId: `demo/gal${i + 1}`,
  createdAt: new Date(Date.UTC(2026, 8, 1 + i)).toISOString(),
}));

const comments = [
  "Wonderful trip, very well organised. (demo)",
  "Guide was friendly and hotels were clean. (demo)",
  "Good value for money, will book again. (demo)",
  "Transport was a bit late on day 2 but overall great. (demo)",
];
export const reviews: Review[] = Array.from({ length: 10 }, (_, i): Review => ({
  id: i + 1,
  customerName: customers[i % customers.length].name,
  tourName: packages[i % packages.length].title,
  packageId: packages[i % packages.length].id,
  rating: 3 + (i % 3),
  comment: comments[i % comments.length],
  status: i % 4 === 0 ? "Pending" : i % 7 === 0 ? "Rejected" : "Approved",
  createdAt: new Date(Date.UTC(2026, 9, 2 + i * 2)).toISOString(),
}));

export const settings: WebsiteSettings = {
  companyName: "Baig Tours",
  logo: null,
  favicon: null,
  address: "Office address - to be provided",
  phone: "+92 300 0000000",
  email: "info@example.com",
  whatsappNumber: "923000000000",
  social: {
    facebook: "",
    instagram: "https://www.instagram.com/baigtour_pakistan_",
    tiktok: "https://www.tiktok.com/@baigtourspakistan1",
    youtube: "",
    twitter: "",
  },
  footerContent: "© Baig Tours. All rights reserved.",
  googleMapsEmbed: "",
  seo: {
    metaTitle: "Baig Tours - Tour & Travel Packages Pakistan",
    metaDescription: "Book domestic and international tour packages with Baig Tours.",
    keywords: "baig tours, tour packages, hunza, skardu, turkey, dubai",
    canonicalUrl: "",
  },
};

export const notifications: AdminNotification[] = [
  { id: 1, type: "booking", title: "New booking", message: "Ali Raza booked Hunza Valley Family Tour", isRead: false, createdAt: new Date(Date.now() - 12 * 60000).toISOString(), link: "/admin/bookings/1" },
  { id: 2, type: "review", title: "New review", message: "Sana Malik left a 5-star review", isRead: false, createdAt: new Date(Date.now() - 3 * 3600000).toISOString(), link: "/admin/reviews" },
  { id: 3, type: "inquiry", title: "New inquiry", message: "Inquiry received about Turkey tour", isRead: true, createdAt: new Date(Date.now() - 26 * 3600000).toISOString() },
];

export const DEMO_ADMIN = {
  email: "admin@baigtours.com",
  password: "Admin@12345",
  user: { id: 1, name: "Baig Tours Admin", email: "admin@baigtours.com", role: "super_admin" as const },
};
