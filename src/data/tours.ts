export type ItineraryDay = {
  title: string;
  description: string;
};

export type Tour = {
  slug: string;
  name: string;
  category: string;
  location: string;
  duration: string;
  groupSize: string;
  difficulty: string;
  price: string;
  image: string;
  description: string;
  rating: string;
  booked: string;
  featured?: boolean;
  highlights: string[];
  itinerary: ItineraryDay[];
  included: string[];
  notIncluded: string[];
};

// Tour information is kept in one file so the listing and detail pages use the same data.
export const tours: Tour[] = [
  {
    slug: "hunza-valley-luxury-escape",
    name: "Hunza Valley Luxury Escape",
    category: "Luxury",
    location: "Hunza Valley, Gilgit-Baltistan",
    duration: "6 Days / 5 Nights",
    groupSize: "2–12 people",
    difficulty: "Easy",
    price: "Rs 104,000",
    image: "https://cdn.sanity.io/images/83xxlo2o/production/d847b8b8fc86d19cf545d53e827af60aa445a00f-1170x1560.jpg?rect=0,362,1170,836&w=1400&h=1000",
    description: "Enjoy a comfortable escape through Hunza, with mountain views, historic forts, Attabad Lake and welcoming local experiences.",
    rating: "4.9 (214 reviews)",
    booked: "1840+ times",
    featured: true,
    highlights: ["Sunrise over Rakaposhi from a private balcony suite", "Guided walk through Karimabad's old town and Baltit Fort", "Private boat ride on turquoise Attabad Lake", "Apricot orchard breakfast with a local Hunzai family"],
    itinerary: [
      { title: "Arrival in Gilgit → Hunza", description: "Scenic drive along the Karakoram Highway, with evening arrival in Karimabad and a welcome dinner overlooking the valley." },
      { title: "Baltit & Altit Forts", description: "Explore centuries-old forts, traditional Hunzai villages and terraced orchards." },
      { title: "Attabad Lake & Passu Cones", description: "Enjoy a private boat ride on Attabad Lake, followed by photography at the Passu peaks." },
      { title: "Eagle's Nest Sunrise", description: "Visit Duikar viewpoint for sunrise over Rakaposhi, with a free afternoon." },
      { title: "Khunjerab Valley Day Trip", description: "Take an optional drive towards the China border region and explore Khunjerab National Park." },
      { title: "Departure", description: "Enjoy breakfast, shop in Karimabad bazaar and transfer to Gilgit airport." }
    ],
    included: ["5-night boutique hotel stay", "Private air-conditioned vehicle and driver", "Daily breakfast and 3 curated dinners", "English-speaking mountain guide", "All entry fees and permits"],
    notIncluded: ["Domestic or international airfare", "Travel insurance", "Personal expenses"]
  },
  {
    slug: "skardu-adventure-expedition",
    name: "Skardu Adventure Expedition",
    category: "Adventure",
    location: "Skardu, Gilgit-Baltistan",
    duration: "5 Days / 4 Nights",
    groupSize: "4–16 people",
    difficulty: "Moderate",
    price: "Rs 14,000",
    image: "https://cdn.sanity.io/images/83xxlo2o/production/3c9ed938c34a32b56e3284aef2f45e539b2c55bf-1170x1560.jpg?rect=0,362,1170,836&w=1400&h=1000",
    description: "Explore Skardu's dramatic landscapes with a Cold Desert jeep safari, Deosai plains, Sheosar Lake and the beautiful Kachura lakes.",
    rating: "4.8 (176 reviews)",
    booked: "1320+ times",
    highlights: ["Jeep safari across the Cold Desert dunes", "Trek to Deosai's Sheosar Lake", "Sunset at Shangrila Resort's Lower Kachura Lake", "Camping beneath the night sky"],
    itinerary: [
      { title: "Arrival & Cold Desert", description: "Land in Skardu and enjoy a jeep ride across the Katpana Cold Desert dunes." },
      { title: "Deosai National Plains", description: "Drive to Deosai, look out for Himalayan brown bears and stay overnight at the camp." },
      { title: "Sheosar Lake Trek", description: "Take a morning trek to Sheosar Lake and return to Skardu by evening." },
      { title: "Shangrila & Upper Kachura", description: "Enjoy boating and photography around two of Pakistan's best-known lakes." },
      { title: "Departure", description: "Enjoy a free morning before your transfer to the airport." }
    ],
    included: ["4-night stay (hotel and camping)", "4x4 jeep transport", "All meals", "Certified trek guide", "Camping equipment"],
    notIncluded: ["Airfare to Skardu", "Personal gear", "Travel insurance"]
  },
  {
    slug: "fairy-meadows-nanga-parbat-trek",
    name: "Fairy Meadows & Nanga Parbat Base Camp Trek",
    category: "Trekking",
    location: "Fairy Meadows, Gilgit-Baltistan",
    duration: "4 Days / 3 Nights",
    groupSize: "6–14 people",
    difficulty: "Challenging",
    price: "Rs 13,000",
    image: "https://cdn.sanity.io/images/83xxlo2o/production/9d5bc5e7a39d7e611ae1d92597ac3639467d5071-1170x1560.jpg?rect=0,362,1170,836&w=1400&h=1000",
    description: "Take on an unforgettable mountain journey with a jeep ride, forest trails, a stay at Fairy Meadows and views of Nanga Parbat.",
    rating: "4.7 (141 reviews)",
    booked: "980+ times",
    highlights: ["Jeep ride along the mountain track", "Trek to Nanga Parbat Base Camp", "Wooden cabin stay beneath pine forests", "Views of the ninth-highest peak on Earth"],
    itinerary: [
      { title: "Raikot Bridge → Fairy Meadows", description: "Take a thrilling jeep ascent, followed by a short forest trek to the meadows." },
      { title: "Base Camp Trek", description: "Spend the day trekking to Nanga Parbat Base Camp with a packed lunch." },
      { title: "Leisure & Viewpoints", description: "Explore Bayal Camp viewpoint and the pine forest trails." },
      { title: "Descent & Departure", description: "Descend to Raikot Bridge in the morning and continue your onward journey." }
    ],
    included: ["3-night cabin stay", "Jeep transfer from Raikot Bridge", "All meals", "Local trekking guide and porter"],
    notIncluded: ["Transport to Raikot Bridge", "Sleeping bags", "Travel insurance"]
  },
  {
    slug: "lahore-heritage-culinary-city-tour",
    name: "Lahore Heritage & Culinary City Tour",
    category: "Culture",
    location: "Lahore, Punjab",
    duration: "3 Days / 2 Nights",
    groupSize: "2–25 people",
    difficulty: "Easy",
    price: "Rs 12,000",
    image: "https://cdn.sanity.io/images/83xxlo2o/production/793cba5fa68d5d2592aa0066825218e84a846da8-1440x1440.jpg?rect=0,206,1440,1029&w=1400&h=1000",
    description: "Discover Lahore's historic landmarks, the Wagah Border ceremony and the flavours of the Old Anarkali food streets.",
    rating: "4.9 (189 reviews)",
    booked: "1560+ times",
    highlights: ["Badshahi Mosque and Lahore Fort guided walk", "Wagah Border flag-lowering ceremony", "Food trail through Old Anarkali", "Evening at the illuminated Delhi Gate"],
    itinerary: [
      { title: "Old City Walking Tour", description: "Explore Lahore Fort, Badshahi Mosque and the Royal Trail." },
      { title: "Wagah Border & Food Trail", description: "Attend the afternoon border ceremony, followed by an Old Anarkali food walk." },
      { title: "Departure", description: "Visit Shalimar Gardens and continue with your onward transfer." }
    ],
    included: ["2-night 4-star hotel", "Private city guide", "Wagah Border transfer", "Food trail with 6 tastings"],
    notIncluded: ["Flights", "Lunch on day 2", "Travel insurance"]
  }
];
