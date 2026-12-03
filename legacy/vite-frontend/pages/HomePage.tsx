import { tours } from "../data/tours";

type HomePageProps = { onNavigate: (path: string) => void };

function HomePage({ onNavigate }: HomePageProps) {
  const featuredTours = tours.filter((tour) => tour.featured).concat(tours.filter((tour) => !tour.featured).slice(0, 2));

  return (
    <>
      <section className="relative flex min-h-[560px] items-center overflow-hidden bg-stone-950 sm:min-h-[640px]">
        <img
          src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=2000&q=90"
          alt="Mountain scenery in northern Pakistan"
          className="absolute inset-0 h-full w-full object-cover"
          onError={(event) => { event.currentTarget.src = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=90"; }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/10" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-24 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">Discover Pakistan with Baig Tours</p>
          <h1 className="mt-5 max-w-3xl font-serif text-5xl font-medium leading-tight text-white sm:text-7xl">Find your next <span className="text-amber-400">great escape.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/80 sm:text-lg">From the peaks of the north to the heritage of historic cities, discover journeys made to stay with you.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button type="button" onClick={() => onNavigate("/tours")} className="rounded-full bg-amber-500 px-7 py-3.5 text-sm font-semibold text-stone-950 transition hover:bg-amber-400">Explore tours</button>
            <button type="button" onClick={() => onNavigate("/destinations")} className="rounded-full border border-white/60 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white hover:text-stone-900">Discover destinations</button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">Handpicked experiences</p>
            <h2 className="mt-3 font-serif text-3xl font-medium text-stone-900 sm:text-4xl">Popular tour packages</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-stone-600">A few of our favourite ways to experience the beauty and culture of Pakistan.</p>
          </div>
          <button type="button" onClick={() => onNavigate("/tours")} className="self-start text-sm font-semibold text-stone-900 hover:text-amber-700 sm:self-auto">View all tours <span aria-hidden="true">↗</span></button>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {featuredTours.map((tour) => (
            <article key={tour.slug} className="group overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgba(30,25,15,0.07)]">
              <div className="h-56 overflow-hidden"><img src={tour.image} alt={tour.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div>
              <div className="p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">{tour.location}</p>
                <h3 className="mt-2 text-lg font-semibold text-stone-900">{tour.name}</h3>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-4 text-sm"><span className="text-stone-500">{tour.duration}</span><button type="button" onClick={() => onNavigate(`/tours/${tour.slug}`)} className="font-semibold text-stone-900 hover:text-amber-700">View details ↗</button></div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#201f1a] px-5 py-14 text-center text-white sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">Your journey starts here</p>
        <h2 className="mx-auto mt-3 max-w-2xl font-serif text-3xl font-medium sm:text-4xl">Ready to explore somewhere new?</h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-white/70">Browse our tour packages and find the journey that feels right for you.</p>
        <button type="button" onClick={() => onNavigate("/tours")} className="mt-7 rounded-full bg-amber-500 px-7 py-3.5 text-sm font-semibold text-stone-950 hover:bg-amber-400">Browse tours</button>
      </section>
    </>
  );
}

export default HomePage;
