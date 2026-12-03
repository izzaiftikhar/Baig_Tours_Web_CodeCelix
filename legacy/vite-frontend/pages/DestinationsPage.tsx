import { tours } from "../data/tours";

type DestinationsPageProps = {
  onNavigate: (path: string) => void;
};

const destinations = [
  { name: "Hunza Valley", region: "Gilgit-Baltistan", description: "Mountain views, historic forts, peaceful villages and Attabad Lake.", tourSlug: "hunza-valley-luxury-escape", imageIndex: 0 },
  { name: "Skardu", region: "Gilgit-Baltistan", description: "Discover the Cold Desert, Deosai Plains and beautiful alpine lakes.", tourSlug: "skardu-adventure-expedition", imageIndex: 1 },
  { name: "Fairy Meadows", region: "Gilgit-Baltistan", description: "Explore forest trails and enjoy views of Nanga Parbat.", tourSlug: "fairy-meadows-nanga-parbat-trek", imageIndex: 2 },
  { name: "Lahore", region: "Punjab", description: "Experience historic landmarks, lively streets and traditional food.", tourSlug: "lahore-heritage-culinary-city-tour", imageIndex: 3 },
];

function DestinationsPage({ onNavigate }: DestinationsPageProps) {
  return (
    <>
      <section className="relative flex min-h-[340px] items-end overflow-hidden bg-stone-900 sm:min-h-[390px]">
        <img src={tours[0].image} alt="Mountain destination in Pakistan" className="absolute inset-0 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101418] via-[#101418]/55 to-black/10" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-14 pt-28 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-400">Explore Pakistan</p>
          <h1 className="mt-4 font-serif text-5xl font-medium text-white sm:text-6xl">Destinations</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-white/75">Discover the places and landscapes behind our carefully planned tours.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <div className="mb-8"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Find your next journey</p><h2 className="mt-3 font-serif text-3xl text-stone-900 sm:text-4xl">Places worth discovering</h2></div>
        <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-4">
          {destinations.map((destination) => {
            const relatedTour = tours.find((tour) => tour.slug === destination.tourSlug);
            if (!relatedTour) return null;

            return (
              <article key={destination.name} className="group overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgba(30,25,15,0.07)]">
                <div className="h-60 overflow-hidden"><img src={relatedTour.image} alt={destination.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div>
                <div className="p-6"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-600">{destination.region}</p><h3 className="mt-2 text-xl font-semibold text-stone-900">{destination.name}</h3><p className="mt-3 min-h-[72px] text-sm leading-6 text-stone-600">{destination.description}</p><button type="button" onClick={() => onNavigate(`/tours/${destination.tourSlug}`)} className="mt-5 text-sm font-semibold text-stone-900 hover:text-amber-600">Explore tour ↗</button></div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

export default DestinationsPage;
