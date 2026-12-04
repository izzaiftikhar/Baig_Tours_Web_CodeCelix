const BY_SLUG: Record<string, string> = {
  hunza: '/images/hero.jpg',
  skardu: '/images/skardu.jpg',
  'fairy-meadows': '/images/fairy-meadows.jpg',
  swat: '/images/swat.jpg',
  'naran-kaghan': '/images/naran-kaghan.jpg',
  dubai: '/images/cta.jpg',
  turkey: '/images/bento.jpg',
};

export function destinationImage(d: { image_url?: string | null; slug: string }): string {
  return d.image_url || BY_SLUG[d.slug] || '/images/hero.jpg';
}
