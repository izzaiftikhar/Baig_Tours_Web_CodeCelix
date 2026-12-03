// SAMPLE DATA: used only while NEXT_PUBLIC_API_URL is empty.
// Replace by setting the API URL in .env.local; you can then delete this file's content.
// Keys are snake_case, matching the API contract.
import type { PublicBooking as Booking, Category, Destination, PublicGalleryItem as GalleryItem, Inquiry, PublicReview as Review, SiteSettings, Tour, TourType } from './types';

export const settings: SiteSettings = { whatsapp: '923001234567', phone: '+92 300 1234567', email: 'hello@baigtours.pk', facebook: '', instagram: '' };

export const destinations: Destination[] = [
  { id: 1, name: 'Hunza Valley', slug: 'hunza', country: 'Pakistan', is_popular: true },
  { id: 2, name: 'Skardu', slug: 'skardu', country: 'Pakistan', is_popular: true },
  { id: 3, name: 'Swat', slug: 'swat', country: 'Pakistan', is_popular: false },
  { id: 4, name: 'Dubai', slug: 'dubai', country: 'International', is_popular: true },
  { id: 5, name: 'Istanbul', slug: 'istanbul', country: 'International', is_popular: true },
];
export const categories: Category[] = [
  { id: 1, name: 'Adventure', slug: 'adventure' }, { id: 2, name: 'Cultural', slug: 'cultural' },
  { id: 3, name: 'Beach & City', slug: 'beach-city' }, { id: 4, name: 'Family', slug: 'family' },
];

function mk(id: number, slug: string, title: string, d: number, c: number, price: number, disc: number | null, duration: string, type: TourType, seats: number, dep: string, featured: boolean, highlights: string[], days: [string, string][]): Tour {
  const dest = destinations.find((x) => x.id === d)!, cat = categories.find((x) => x.id === c)!;
  return {
    id, title, slug, category_id: c, category_name: cat.name, category_slug: cat.slug,
    destination_id: d, destination_name: dest.name, destination_slug: dest.slug,
    price, discount_price: disc, duration, tour_type: type, available_seats: seats, departure_date: dep, return_date: '',
    pickup_location: 'Lahore, Liberty Market', hotel_info: '3–4 star, twin sharing', transport_info: 'AC coach / flight', meals: 'Breakfast & dinner',
    description: 'Sample description. Replace with real content from the API.', highlights,
    included: ['Accommodation', 'Transport', 'Daily breakfast', 'Tour guide'], excluded: ['Personal expenses', 'Lunches', 'Travel insurance'],
    faqs: [{ question: 'What is the cancellation policy?', answer: 'Cancel up to 7 days before departure for a partial refund.' }, { question: 'How do I pay?', answer: 'Our team records payment after your booking is confirmed.' }],
    featured_image: '', gallery_images: [], is_featured: featured, is_active: true,
    itinerary: days.map((t, i) => ({ day_number: i + 1, title: t[0], description: t[1] })),
  };
}
export const tours: Tour[] = [
  mk(1, 'hunza-fairy-meadows-7d', 'Hunza & Fairy Meadows, 7 days', 1, 1, 85000, 72000, '7 days', 'Group', 12, '2026-12-12', true, ['Altit & Baltit forts', 'Fairy Meadows trek', 'Attabad Lake boat ride'], [['Lahore to Islamabad', 'Meet at the pickup point and drive north.'], ['Chilas and Raikot Bridge', 'Overnight near the Karakoram Highway.'], ['Fairy Meadows trek', 'Hike to the base of Nanga Parbat.'], ['Hunza arrival', 'Check in and explore Karimabad.'], ['Forts and lake', 'Visit Altit, Baltit and Attabad Lake.'], ['Passu and Sost', 'Hussaini bridge and Passu cones.'], ['Return', 'Drive back with a lunch stop.']]),
  mk(2, 'skardu-deosai-5d', 'Skardu & Deosai Plains, 5 days', 2, 1, 65000, null, '5 days', 'Private', 6, '2026-12-20', true, ['Shangrila Resort', 'Deosai National Park', 'Upper Kachura Lake'], [['Fly to Skardu', 'Morning flight and sightseeing.'], ['Shigar and Khaplu', 'Day trip to the valleys.'], ['Deosai Plains', 'Jeep safari.'], ['Kachura Lakes', 'Lake walks.'], ['Return flight', 'Airport transfer.']]),
  mk(3, 'swat-kalam-4d', 'Swat & Kalam Family Escape, 4 days', 3, 4, 38000, 34000, '4 days', 'Family', 15, '2026-12-05', false, ['Malam Jabba', 'Mahodand Lake', 'Riverside dinner'], [['Drive to Swat', 'Overnight in Mingora.'], ['Kalam valley', 'Ushu forest and river.'], ['Mahodand Lake', 'Jeep ride and picnic.'], ['Return', 'Drive back.']]),
  mk(4, 'dubai-city-break-5d', 'Dubai City Break, 5 days', 4, 3, 210000, 185000, '5 days', 'Honeymoon', 8, '2027-01-10', true, ['Burj Khalifa', 'Desert safari', 'Marina cruise'], [['Arrival', 'Airport pickup.'], ['City tour', 'Burj Khalifa and Dubai Mall.'], ['Desert safari', 'Dune bashing and BBQ.'], ['Free day', 'Beach or shopping.'], ['Departure', 'Airport drop-off.']]),
  mk(5, 'istanbul-heritage-6d', 'Istanbul Heritage, 6 days', 5, 2, 260000, null, '6 days', 'Group', 10, '2027-02-14', false, ['Hagia Sophia', 'Bosphorus cruise', 'Grand Bazaar'], [['Arrival', 'Transfer to hotel.'], ['Old city', 'Hagia Sophia and Blue Mosque.'], ['Bosphorus', 'Cruise and lunch.'], ['Bazaars', 'Grand Bazaar.'], ['Free day', 'Optional day trip.'], ['Departure', 'Airport drop-off.']]),
];

export const reviews: Review[] = [
  { id: 1, tour_id: 1, customer_name: 'Ali R.', rating: 5, review_text: 'Superb organisation and a lovely guide.', is_featured: true, status: 'approved', created_at: '2026-10-01' },
  { id: 2, tour_id: 2, customer_name: 'Sana K.', rating: 5, review_text: 'Deosai was unforgettable.', is_featured: true, status: 'approved', created_at: '2026-10-05' },
  { id: 3, tour_id: 1, customer_name: 'Bilal M.', rating: 4, review_text: 'Good value for the price.', is_featured: false, status: 'pending', created_at: '2026-10-09' },
];
export const bookings: Booking[] = [];
export const inquiries: Inquiry[] = [];
export const gallery: GalleryItem[] = [
  { id: 1, title: 'Hunza at dawn', media_type: 'image', media_url: '', category: 'Domestic Tours' },
  { id: 2, title: 'Burj skyline', media_type: 'image', media_url: '', category: 'International Tours' },
  { id: 3, title: 'Group at Fairy Meadows', media_type: 'image', media_url: '', category: 'Customer Memories' },
];
