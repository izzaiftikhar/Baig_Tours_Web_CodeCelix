import type { Metadata } from "next";
export const metadata: Metadata = { title: "About Baig Tours", description: "Learn about Baig Tours and how we help travellers plan trips across Pakistan and abroad." };
export default function AboutPage() {
  return <article className="stack"><p className="eyebrow">About us</p><h1>Travel plans built around people</h1><p>Baig Tours helps travellers explore destinations across Pakistan and internationally through group, private, family and honeymoon tour packages.</p><h2>How we work</h2><p>Browse available tours, review the itinerary and submit a booking request. Our team follows up to confirm availability, answer questions and discuss the next steps before your trip is finalised.</p><h2>Our approach</h2><ul><li>Clear tour information and planned itineraries.</li><li>Booking requests without creating an account.</li><li>Direct communication with the team for confirmation.</li></ul></article>;
}
