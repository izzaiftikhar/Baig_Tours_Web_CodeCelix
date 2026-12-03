import { useMemo, useState } from "react";
import Hero from "../components/Hero";
import { tours } from "../data/tours";

type ToursPageProps = {
  onNavigate: (path: string) => void;
};

const categories = ["All", "Adventure", "Trekking", "Luxury", "Culture"];

function ToursPage({ onNavigate }: ToursPageProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");

  // First filter by category and search text, then apply the selected sort order.
  const visibleTours = useMemo(() => {
    const filteredTours = tours.filter((tour) => {
      const matchesCategory = activeCategory === "All" || tour.category === activeCategory;
      const searchText = `${tour.name} ${tour.location} ${tour.category}`.toLowerCase();
      const matchesSearch = searchText.includes(search.trim().toLowerCase());
      return matchesCategory && matchesSearch;
    });

    if (sort === "name") {
      return [...filteredTours].sort((first, second) => first.name.localeCompare(second.name));
    }

    return filteredTours;
  }, [activeCategory, search, sort]);

  return (
    <>
      <Hero />
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <div className="flex flex-wrap gap-2.5" aria-label="Filter tours by category">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`rounded-full border px-5 py-3 text-sm font-medium transition ${
                activeCategory === category
                  ? "border-amber-500 bg-amber-500 text-stone-950"
                  : "border-stone-300 text-stone-800 hover:border-amber-500"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500" aria-live="polite">
            Showing {visibleTours.length} of {tours.length} tours
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="tour-search">Search tours</label>
            <input
              id="tour-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tours or places"
              className="min-w-0 rounded-full border border-stone-300 bg-white px-5 py-3 text-sm outline-none focus:border-amber-500 sm:w-64"
            />
            <label className="sr-only" htmlFor="tour-sort">Sort tours</label>
            <select
              id="tour-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="rounded-full border border-stone-300 bg-white px-5 py-3 text-sm outline-none focus:border-amber-500"
            >
              <option value="featured">Sort: Recommended</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {visibleTours.length > 0 ? (
          <div className="mt-7 grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
            {visibleTours.map((tour) => (
              <article key={tour.slug} className="group overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgba(30,25,15,0.07)] transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(30,25,15,0.12)]">
                <div className="relative h-64 overflow-hidden">
                  <img src={tour.image} alt={tour.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-4 top-4 rounded-full bg-amber-500 px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-stone-950">
                    {tour.category}
                  </span>
                  {tour.featured && <span className="absolute right-4 top-4 rounded-full bg-white/95 px-4 py-2 text-[11px] font-semibold uppercase text-stone-800">Most loved</span>}
                </div>
                <div className="p-6">
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-stone-500">{tour.location}</p>
                  <h2 className="mt-2 text-xl font-semibold text-stone-900">{tour.name}</h2>
                  <p className="mt-3 min-h-[48px] text-sm leading-6 text-stone-600">{tour.description}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                    <div>
                      <p className="text-xs text-stone-500">{tour.duration}</p>
                      <p className="mt-1 font-semibold text-stone-900">{tour.price}</p>
                    </div>
                    <button type="button" onClick={() => onNavigate(`/tours/${tour.slug}`)} className="text-sm font-semibold text-stone-900 hover:text-amber-600">
                      View details ↗
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-stone-900">No tours found</h2>
            <p className="mt-2 text-sm text-stone-500">Try another category or search term.</p>
            <button type="button" onClick={() => { setActiveCategory("All"); setSearch(""); }} className="mt-5 rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-stone-950">
              Clear filters
            </button>
          </div>
        )}
      </section>
    </>
  );
}

export default ToursPage;
