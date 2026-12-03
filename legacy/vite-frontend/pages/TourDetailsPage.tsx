import { tours } from "../data/tours";

type TourDetailsPageProps = {
  tourSlug: string;
  onNavigate: (path: string) => void;
};

function TourDetailsPage({ tourSlug, onNavigate }: TourDetailsPageProps) {
  const tour = tours.find((item) => item.slug === tourSlug);

  if (!tour) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-24 text-center sm:px-8">
        <h1 className="text-3xl font-semibold text-stone-900">Tour not found</h1>
        <p className="mt-3 text-stone-600">This tour link may be incorrect.</p>
        <button type="button" onClick={() => onNavigate("/tours")} className="mt-6 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-stone-950">Browse all tours</button>
      </section>
    );
  }

  return (
    <>
      <section className="relative min-h-[430px] overflow-hidden bg-stone-900 sm:min-h-[540px]">
        <img src={tour.image} alt={tour.name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101418] via-black/45 to-black/15" />
        <div className="relative mx-auto flex min-h-[430px] max-w-7xl flex-col justify-end px-5 pb-12 pt-28 sm:min-h-[540px] sm:px-8 sm:pb-16">
          <button type="button" onClick={() => onNavigate("/tours")} className="mb-8 w-fit text-sm text-white/80 hover:text-amber-400">← Back to all tours</button>
          <span className="w-fit rounded-full bg-amber-500 px-4 py-2 text-xs font-semibold uppercase text-stone-950">{tour.category}</span>
          <h1 className="mt-5 max-w-3xl font-serif text-4xl font-medium text-white sm:text-6xl">{tour.name}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/80">{tour.description}</p>
          <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/90">
            <span>⌖ {tour.location}</span><span>◷ {tour.duration}</span><span>★ {tour.rating}</span>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16 lg:py-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Tour overview</p>
          <h2 className="mt-3 font-serif text-3xl text-stone-900">A closer look at your journey</h2>
          <p className="mt-5 max-w-3xl text-base leading-8 text-stone-600">{tour.description}</p>

          <div className="mt-12">
            <h2 className="text-2xl font-semibold text-stone-900">Trip highlights</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {tour.highlights.map((highlight) => <li key={highlight} className="flex items-start gap-3 rounded-xl bg-white p-4 text-sm leading-6 text-stone-700 shadow-sm"><span className="text-amber-600">✓</span>{highlight}</li>)}
            </ul>
          </div>

          <div className="mt-12">
            <h2 className="text-2xl font-semibold text-stone-900">Day-by-day itinerary</h2>
            <div className="mt-6 space-y-0">
              {tour.itinerary.map((day, index) => (
                <div key={day.title} className="relative flex gap-5 pb-8 last:pb-0">
                  {index !== tour.itinerary.length - 1 && <span className="absolute left-[19px] top-10 h-[calc(100%-30px)] w-px bg-stone-200" />}
                  <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-stone-950">{index + 1}</span>
                  <div className="pt-1"><p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Day {index + 1}</p><h3 className="mt-1 text-lg font-semibold text-stone-900">{day.title}</h3><p className="mt-2 text-sm leading-7 text-stone-600">{day.description}</p></div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            <div><h2 className="text-xl font-semibold text-stone-900">What's included</h2><ul className="mt-4 space-y-3 text-sm text-stone-600">{tour.included.map((item) => <li key={item}>✓ {item}</li>)}</ul></div>
            <div><h2 className="text-xl font-semibold text-stone-900">Not included</h2><ul className="mt-4 space-y-3 text-sm text-stone-600">{tour.notIncluded.map((item) => <li key={item}>– {item}</li>)}</ul></div>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-6 shadow-[0_8px_30px_rgba(30,25,15,0.06)] lg:sticky lg:top-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">Plan your trip</p>
          <h2 className="mt-3 text-2xl font-semibold text-stone-900">Interested in this tour?</h2>
          <p className="mt-3 text-sm leading-6 text-stone-600">Contact Baig Tours to ask about dates and availability.</p>
          <p className="mt-6 text-2xl font-bold text-stone-900">{tour.price}</p>
          <p className="mt-1 text-xs text-stone-500">Per person, twin-sharing</p>
          <div className="mt-6 space-y-4 border-y border-stone-100 py-5 text-sm">
            <div className="flex justify-between gap-4"><span className="text-stone-500">Duration</span><span className="font-medium text-stone-900">{tour.duration}</span></div>
            <div className="flex justify-between gap-4"><span className="text-stone-500">Group size</span><span className="font-medium text-stone-900">{tour.groupSize}</span></div>
            <div className="flex justify-between gap-4"><span className="text-stone-500">Difficulty</span><span className="font-medium text-stone-900">{tour.difficulty}</span></div>
            <div className="flex justify-between gap-4"><span className="text-stone-500">Booked</span><span className="font-medium text-stone-900">{tour.booked}</span></div>
          </div>
          <a href="tel:+923079222271" className="mt-6 flex w-full items-center justify-center rounded-full bg-amber-500 px-5 py-3.5 text-sm font-semibold text-stone-950 transition hover:bg-amber-400">Enquire about this tour</a>
          <p className="mt-3 text-center text-xs text-stone-500">Call Baig Tours: 0307 9222271</p>
        </aside>
      </section>
    </>
  );
}

export default TourDetailsPage;
