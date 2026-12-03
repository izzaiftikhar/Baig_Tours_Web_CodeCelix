import Image from "next/image";

function Hero() {
  return (
    <section className="relative flex min-h-[340px] items-end overflow-hidden bg-stone-900 sm:min-h-[390px]">
      <Image
        src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=90"
        alt="Mountain landscape in northern Pakistan"
        fill
        sizes="100vw"
        priority
        className="object-cover opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#101418] via-[#101418]/55 to-black/10" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-14 pt-28 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-400">Curated journeys across Pakistan</p>
        <h1 className="mt-4 font-serif text-5xl font-medium tracking-tight text-white sm:text-6xl">All Tours</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-white/75">
          Find your next adventure with local guides and thoughtfully planned journeys through Pakistan.
        </p>
      </div>
    </section>
  );
}

export default Hero;
