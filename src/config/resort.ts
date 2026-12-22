export type RoomId =
  | "deluxe-mountain-view"
  | "premium-lake-view"
  | "family-suite"
  | "royal-lake-suite";

export type MealPlanId = "none" | "breakfast" | "map";

export interface RoomConfig {
  id: RoomId;
  slug: RoomId;
  name: string;
  shortTag: string;
  ratePerNight: number;
  totalInventory: number;
  baseAdults: number;
  baseChildren: number;
  baseMaxGuests: number;
  capacityLabel: string;
  sizeSqFt: number;
  bedType: string;
  viewLabel: string;
  image: string;
  imageAlt: string;
  summary: string;
  description: string;
  amenities: string[];
  highlights: string[];
}

export interface MealPlanConfig {
  id: MealPlanId;
  name: string;
  pricePerGuestPerNight: number;
  summary: string;
}

export interface AddOnConfig {
  id: string;
  name: string;
  price: number;
  unitLabel: string;
  description: string;
}

export interface PackageConfig {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  nights: number;
  guestsLabel: string;
  roomId: RoomId;
  mealPlan: MealPlanId;
  addOnIds: string[];
  highlights: string[];
  bestFor: string;
}

export interface SampleReview {
  id: string;
  guestName: string;
  originCity: string;
  stayMonth: string;
  roomStayed: string;
  quote: string;
  isSample: true;
}

export const RESORT_INFO = {
  name: "MS Hotels and Resort",
  shortName: "MS Hotels",
  tagline: "Lake-facing comfort & Kumaoni warmth in Mallital, Nainital",
  ownerName: "Inderjeet Dikshit",
  address: "Mallital, Nainital, Uttarakhand 263001",
  addressNote: "Sample address — replace with exact road / landmark",
  phoneDisplay: "+91 00000 00000",
  phoneHref: "tel:+910000000000",
  whatsappNumber: "910000000000",
  email: "reservations@example.com",
  checkInTime: "1:00 PM",
  checkOutTime: "11:00 AM",
  idPolicy:
    "Valid government photo ID (Aadhaar, Passport, Driving Licence, or Voter ID) is required at check-in.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://ms-hotels-nainital.example.com",
  demoCredentials: {
    email: "owner@mshotels.demo",
    pin: "nainital2026",
  },
  imageCreditNote:
    "Representative photographs and illustrations shown for preview; replace with property photos after photoshoot.",
} as const;

export const PRICING_RULES = {
  extraBedPerNight: 1000,
  weekendSurchargePct: 0.15, // Friday & Saturday nights
  peakSurchargePct: 0.25, // Apr 15 – Jun 30 and Dec 24 – Jan 2
  gstThresholdInr: 7500,
  gstLowRate: 0.05,
  gstHighRate: 0.18,
  couponCode: "DIRECT10",
  couponDiscountPct: 0.1,
  freeCancellationDaysBeforeCheckIn: 7,
} as const;

export const ROOMS: RoomConfig[] = [
  {
    id: "deluxe-mountain-view",
    slug: "deluxe-mountain-view",
    name: "Deluxe Mountain View",
    shortTag: "Deodar hillside · Ground & first floor",
    ratePerNight: 3500,
    totalInventory: 8,
    baseAdults: 2,
    baseChildren: 0,
    baseMaxGuests: 2,
    capacityLabel: "2 Adults (+1 with extra bed)",
    sizeSqFt: 260,
    bedType: "Queen Teak Bed",
    viewLabel: "Misty Deodar Slopes",
    image: "/images/room-deluxe-mountain.webp",
    imageAlt: "Deluxe Mountain View room with warm timber framing and hillside light in Nainital",
    summary:
      "Comfortable hillside room facing tall deodar trees, ideal for couples and solo hill-station stays.",
    description:
      "Designed for quiet mornings in Mallital, the Deluxe Mountain View room pairs solid teak woodwork, crisp cotton bedding, an electric kettle for early-morning chai, and reliable heating for cool Nainital nights.",
    amenities: [
      "Queen teak bed with warm quilt",
      "Room heater on request",
      "Tea & coffee kettle",
      "Hot water geyser 24/7",
      "Free Wi-Fi & smart TV",
      "Attached bath with toiletries",
    ],
    highlights: [
      "Quiet rear hillside orientation away from Mall Road traffic",
      "Ideal value option qualifying for 5% GST even on peak weekends",
    ],
  },
  {
    id: "premium-lake-view",
    slug: "premium-lake-view",
    name: "Premium Lake View",
    shortTag: "Private sit-out · Naini Lake vista",
    ratePerNight: 5200,
    totalInventory: 6,
    baseAdults: 2,
    baseChildren: 1,
    baseMaxGuests: 3,
    capacityLabel: "2 Adults + 1 Child (+1 with extra bed)",
    sizeSqFt: 320,
    bedType: "King Teak Four-Poster Bed",
    viewLabel: "Naini Lake & Valley Mist",
    image: "/images/room-premium-lake.webp",
    imageAlt: "Premium Lake View room with four-poster wooden bed and balcony doors opening to Naini Lake",
    summary:
      "Lake-facing rooms with wooden French doors opening onto a balcony overlooking Naini Lake.",
    description:
      "Wake up to mist drifting over Naini Lake right from your balcony. Spacious enough for two adults and a child, featuring slate and teak finishes, bedside brass lamps, and morning sunlight.",
    amenities: [
      "Private balcony overlooking Naini Lake",
      "King bed + window seating",
      "24/7 hot water & heater",
      "Tea/coffee setup & wardrobe",
      "High-speed Wi-Fi",
      "Room service from our Kumaoni kitchen",
    ],
    highlights: [
      "Direct sunrise view across Naini Lake",
      "Popular pick for couples & small families looking for a lake view resort in Nainital",
    ],
  },
  {
    id: "family-suite",
    slug: "family-suite",
    name: "Family Suite",
    shortTag: "2 connected zones · Balcony seating",
    ratePerNight: 6900,
    totalInventory: 4,
    baseAdults: 4,
    baseChildren: 4,
    baseMaxGuests: 4,
    capacityLabel: "4 Guests (+1 with extra bed)",
    sizeSqFt: 480,
    bedType: "1 King Bed + 2 Twin Beds / Sofa Lounge",
    viewLabel: "Cedar Courtyard & Hills",
    image: "/images/room-family-suite.webp",
    imageAlt: "Spacious Family Suite with lounge seating and Himalayan hillside windows",
    summary:
      "Generous two-zone suite built for parents, kids, and multi-generation Nainital trips.",
    description:
      "Built like a warm hillside home rather than a cramped hotel room, the Family Suite comfortably hosts four guests with separate sleeping and sitting areas, luggage storage, and views of the deodar treeline.",
    amenities: [
      "Four-guest capacity across two zones",
      "Dedicated family lounge & dining table",
      "Two heaters & extra woollen blankets",
      "Mini fridge & kettle setup",
      "Walk-in shower with 24/7 hot water",
      "Interconnecting layout for privacy",
    ],
    highlights: [
      "Spacious choice for a family hotel in Nainital without booking two separate rooms",
      "Applies 5% GST on standard weekdays and drops back to 5% with DIRECT10",
    ],
  },
  {
    id: "royal-lake-suite",
    slug: "royal-lake-suite",
    name: "Royal Lake Suite",
    shortTag: "Top floor · Panoramic terrace",
    ratePerNight: 9500,
    totalInventory: 2,
    baseAdults: 2,
    baseChildren: 1,
    baseMaxGuests: 3,
    capacityLabel: "2 Adults + 1 Child (+1 with extra bed)",
    sizeSqFt: 560,
    bedType: "King Bed + Private Terrace Lounge",
    viewLabel: "Unobstructed Naini Lake Panorama",
    image: "/images/room-royal-lake-suite.webp",
    imageAlt: "Royal Lake Suite interior with carved wooden lounge opening to Naini Lake terrace",
    summary:
      "Our finest upper-level suites with a wide private slate terrace facing the full length of Naini Lake.",
    description:
      "Crafted for honeymoon stays and milestone celebrations, the Royal Lake Suite features folding timber doors onto a wide lakefront sit-out, warm Kumaoni woven accents, and quiet evening views over the water.",
    amenities: [
      "Expansive private terrace facing Naini Lake",
      "Separate living lounge & dressing nook",
      "Hand-carved wooden furniture & brass lamps",
      "Complimentary welcome Kumaoni herbal tea",
      "Priority dining & bonfire seating",
      "Room heaters & plush bedding",
    ],
    highlights: [
      "Signature honeymoon stay in Nainital with unobstructed lake panorama",
      "Only 2 suites on the property for peaceful privacy",
    ],
  },
];

export const MEAL_PLANS: MealPlanConfig[] = [
  {
    id: "none",
    name: "Room Only",
    pricePerGuestPerNight: 0,
    summary: "Accommodation only; order à la carte from our kitchen anytime.",
  },
  {
    id: "breakfast",
    name: "With Breakfast",
    pricePerGuestPerNight: 350,
    summary: "₹350 per guest/night — fresh aloo paratha, poha, eggs, toast, fruit & masala chai.",
  },
  {
    id: "map",
    name: "Breakfast & Dinner (MAP)",
    pricePerGuestPerNight: 900,
    summary: "₹900 per guest/night — morning breakfast plus home-style Kumaoni & North Indian dinner.",
  },
];

export const ADD_ONS: AddOnConfig[] = [
  {
    id: "kathgodam-pickup",
    name: "Kathgodam Station Pickup",
    price: 1800,
    unitLabel: "per transfer",
    description: "Private cab pickup from Kathgodam Railway Station (~35 km uphill to Mallital).",
  },
  {
    id: "boating",
    name: "Naini Lake Boating Pass",
    price: 500,
    unitLabel: "per session",
    description: "Assisted Naini Lake rowboat slot arranged near the Mallital boat stand.",
  },
  {
    id: "sightseeing-taxi",
    name: "Full-Day Sightseeing Taxi",
    price: 2500,
    unitLabel: "per day",
    description: "Local driver tour covering Snow View, Naina Devi, Lover's Point & Bhimtal.",
  },
  {
    id: "candlelight-dinner",
    name: "Terrace Candlelight Dinner",
    price: 2000,
    unitLabel: "per couple",
    description: "Private lake-facing terrace table with four-course Kumaoni or continental dinner.",
  },
  {
    id: "bonfire",
    name: "Evening Deodar Bonfire",
    price: 1200,
    unitLabel: "per evening",
    description: "Warm evening fire pit in the courtyard with roasted snacks and masala chai.",
  },
];

export const PACKAGES: PackageConfig[] = [
  {
    id: "honeymoon-nainital",
    slug: "honeymoon",
    name: "Naini Dawn Honeymoon Stay",
    tagline: "Private lake-view mornings, terrace candlelight dinner & Naini Lake boating",
    nights: 2,
    guestsLabel: "2 Adults",
    roomId: "royal-lake-suite",
    mealPlan: "map",
    addOnIds: ["candlelight-dinner", "boating"],
    bestFor: "Couples seeking a quiet honeymoon stay in Nainital",
    highlights: [
      "2 nights in our Royal Lake Suite (or switch to Premium Lake View in /book)",
      "Daily breakfast & dinner included for two",
      "One private terrace candlelight dinner & Naini Lake boating pass",
      "Eligible for 10% off room charges with code DIRECT10",
    ],
  },
  {
    id: "family-mountain-break",
    slug: "family",
    name: "Kumaon Family Retreat",
    tagline: "Two-zone Family Suite, shared meals & full-day Nainital sightseeing",
    nights: 3,
    guestsLabel: "2 Adults + 2 Children",
    roomId: "family-suite",
    mealPlan: "map",
    addOnIds: ["sightseeing-taxi", "bonfire"],
    bestFor: "Families wanting an easy all-planned stay at a family hotel in Nainital",
    highlights: [
      "3 nights in our spacious 4-guest Family Suite",
      "Morning breakfast & evening dinner for the whole family",
      "Full-day local sightseeing cab + one evening courtyard bonfire",
      "Hassle-free Kathgodam pickup option available at checkout",
    ],
  },
  {
    id: "delhi-weekend-escape",
    slug: "weekend-delhi",
    name: "Weekend Escape from Delhi NCR",
    tagline: "Kathgodam pickup, lake-view room & relaxed Mallital stay",
    nights: 2,
    guestsLabel: "2 Adults",
    roomId: "premium-lake-view",
    mealPlan: "breakfast",
    addOnIds: ["kathgodam-pickup", "boating"],
    bestFor: "Friday–Sunday travellers arriving via Shatabdi / overnight train to Kathgodam",
    highlights: [
      "2 nights in a Premium Lake View room with private balcony",
      "Direct pickup from Kathgodam Railway Station (~35 km)",
      "Morning breakfast + Naini Lake boating pass included",
      "Early tea & luggage hold if arriving early from Delhi",
    ],
  },
];

export const DINING_MENU = {
  hours: "Breakfast 7:30 AM – 10:30 AM · Lunch 12:30 PM – 3:00 PM · Dinner 7:30 PM – 10:30 PM",
  kumaoniSpecialties: [
    {
      name: "Bhatt ki Churkani & Steamed Pahadi Rice",
      note: "Slow-simmered black soybean curry tempered with local jakhiya seeds.",
    },
    {
      name: "Kumaoni Aloo ke Gutke & Bhang ki Chutney",
      note: "Pan-roasted hill potatoes tossed in mustard oil, dry red chillies and roasted hemp-seed dip.",
    },
    {
      name: "Gahat (Kulath) Dal & Mandua Roti",
      note: "Warming Himalayan horse-gram lentils served with finger-millet flatbread and white butter.",
    },
    {
      name: "Bal Mithai & Singori Platter",
      note: "Classic Nainital roasted khoya fudge coated in crisp sugar balls and malai wrapped in malu leaf.",
    },
  ],
  comfortClassics: [
    {
      name: "Masala Chai & Bun Maska on the Terrace",
      note: "Ginger-cardamom milk tea brewed fresh from 6:30 AM as the lake mist lifts.",
    },
    {
      name: "North Indian Homestyle Thali",
      note: "Dal tadka, seasonal sabzi, paneer preparation, phulkas, jeera rice & cucumber raita.",
    },
    {
      name: "Kids & Light Travel Fare",
      note: "Fresh vegetable khichdi, grilled sandwiches, tomato soup, pancakes & warm milk on request.",
    },
  ],
} as const;

export const NAINITAL_ATTRACTIONS = [
  {
    id: "naini-lake",
    name: "Naini Lake & Boat Stand",
    distance: "4 min walk (350 m)",
    category: "Waterfront",
    x: 42,
    y: 62,
    summary:
      "Heart of Nainital shaped like a crescent emerald. Take morning or sunset wooden rowboat rides from the Mallital Flats dock.",
    tip: "Early 7–9 AM rides offer calm water and golden ridge reflections without queues.",
  },
  {
    id: "naina-devi",
    name: "Naina Devi Temple",
    distance: "7 min walk (600 m)",
    category: "Heritage",
    x: 24,
    y: 36,
    summary:
      "Revered Shakti Peeth beside the northern shore of Naini Lake, overlooking the Tibetan Market and Flats ground.",
    tip: "Visit before 8:00 AM for peaceful darshan, then stroll along Thandi Sadak.",
  },
  {
    id: "mall-road",
    name: "Mall Road (Govind Ballabh Pant Marg)",
    distance: "5 min walk (450 m)",
    category: "Stroll & Craft",
    x: 76,
    y: 44,
    summary:
      "Scenic lakeside promenade connecting Mallital to Tallital, dotted with candle shops, bakeries, woollens and Kumaoni sweets.",
    tip: "Vehicles are restricted during evening peak hours — ideal for unhurried family walks.",
  },
  {
    id: "snow-view",
    name: "Snow View Point",
    distance: "15 min via Ropeway / 2.5 km",
    category: "Himalayan Peaks",
    x: 72,
    y: 18,
    summary:
      "Reached by the Mallital Aerial Ropeway or uphill cab, offering clear-morning vistas of Nanda Devi, Trishul and Nanda Kot.",
    tip: "October–February mornings give the sharpest snow-peak visibility.",
  },
  {
    id: "tiffin-top",
    name: "Tiffin Top (Dorothy's Seat)",
    distance: "4 km uphill trek / pony ride",
    category: "Forest Trail",
    x: 22,
    y: 80,
    summary:
      "Oak, pine and deodar forest trail rising to 2,292 m for panoramic views over Nainital town and the Kumaon valley.",
    tip: "Start by 7:30 AM with a packed breakfast box from our reception.",
  },
] as const;

export const SAMPLE_REVIEWS: SampleReview[] = [
  {
    id: "rev-1",
    guestName: "Rohan & Meera Kulkarni",
    originCity: "Pune",
    stayMonth: "October",
    roomStayed: "Premium Lake View",
    quote:
      "Sample review: Waking up to mist drifting over Naini Lake from our balcony while sipping hot ginger chai made the whole trip worthwhile. Walkable to Mallital yet quiet at night.",
    isSample: true,
  },
  {
    id: "rev-2",
    guestName: "Anil Malhotra & Family",
    originCity: "Gurugram",
    stayMonth: "May",
    roomStayed: "Family Suite",
    quote:
      "Sample review: The Family Suite easily accommodated our parents and two kids without feeling cramped. Homestyle aloo ke gutke and dal at dinner felt welcoming after sightseeing.",
    isSample: true,
  },
  {
    id: "rev-3",
    guestName: "Kavita & Siddharth Verma",
    originCity: "Lucknow",
    stayMonth: "November",
    roomStayed: "Royal Lake Suite",
    quote:
      "Sample review: Smooth Kathgodam pickup arranged by the desk, clean warm rooms in the chilly November evening, and genuinely helpful staff for our anniversary bonfire.",
    isSample: true,
  },
  {
    id: "rev-4",
    guestName: "Dr. Pradeep Joshi",
    originCity: "Dehradun",
    stayMonth: "March",
    roomStayed: "Deluxe Mountain View",
    quote:
      "Sample review: Honest pricing, clear GST breakup, no surprise fees at check-out, and easy car parking access near Mallital.",
    isSample: true,
  },
];

export const FAQ_ITEMS = [
  {
    q: "How far is MS Hotels and Resort from Kathgodam Railway Station and Pantnagar Airport?",
    a: "Kathgodam Railway Station is approximately 35 km away (around 1 hour 15 minutes by hill taxi), and Pantnagar Airport is roughly 70 km away (around 2 hours). Private station pickup can be added during booking for ₹1,800.",
  },
  {
    q: "What are the check-in, check-out, and ID requirements?",
    a: "Standard check-in is at 1:00 PM and check-out is at 11:00 AM. Every adult guest must present an original government photo ID at check-in. In this online demo, we never ask for ID numbers, card numbers, or UPI PINs.",
  },
  {
    q: "How is GST calculated on room tariffs in India?",
    a: "Per Indian GST rules, each room-night with a net room charge (after discount, including extra bed if chosen) of ₹7,500 or less attracts 5% GST. Any room-night above ₹7,500 attracts 18% GST. Taxes on meals and add-ons are payable at the hotel.",
  },
  {
    q: "When do Friday/Saturday and Peak Season surcharges apply?",
    a: "Friday and Saturday nights carry a +15% weekend tariff adjustment. Peak season dates (15 April to 30 June and 24 December to 2 January) carry a +25% surcharge. Both apply additively (+40%) on peak weekends, and code DIRECT10 gives 10% off room charges.",
  },
  {
    q: "Can I add an extra bed for a child or third adult?",
    a: "Yes. One optional extra bed per room is available for ₹1,000 per night and adds capacity for one additional guest.",
  },
  {
    q: "What is the cancellation policy for direct bookings?",
    a: "Bookings cancelled at least 7 days before check-in receive a full free cancellation. Cancellations within 7 days of check-in incur one night's room charge (including extra bed and applicable GST for the first night).",
  },
  {
    q: "Is parking available at the hotel in Mallital, Nainital?",
    a: "Yes, on-site / assisted Mallital parking is available for resident guests. Because Nainital restricts private vehicles on Mall Road during peak evening hours, our desk shares arrival timing guidance upon confirmation.",
  },
] as const;

export const GALLERY_ITEMS = [
  {
    id: "g1",
    category: "Lake & Views",
    title: "Naini Lake Dawn from Terrace",
    caption: "Morning mist lifting across the Mallital basin at sunrise (representative image).",
    image: "/images/hero-naini-dawn.webp",
  },
  {
    id: "g2",
    category: "Rooms & Suites",
    title: "Royal Lake Suite & Terrace",
    caption: "Top-floor private timber-and-slate sit-out overlooking Naini Lake (representative image).",
    image: "/images/room-royal-lake-suite.webp",
  },
  {
    id: "g3",
    category: "Rooms & Suites",
    title: "Premium Lake View Balcony",
    caption: "Warm teak four-poster bedroom with French doors to the lake breeze (representative image).",
    image: "/images/room-premium-lake.webp",
  },
  {
    id: "g4",
    category: "Rooms & Suites",
    title: "Deluxe Mountain View",
    caption: "Cosy timber hillside room overlooking deodar pines (representative image).",
    image: "/images/room-deluxe-mountain.webp",
  },
  {
    id: "g5",
    category: "Rooms & Suites",
    title: "Family Suite Lounge",
    caption: "Spacious multi-zone suite designed for families (representative image).",
    image: "/images/room-family-suite.webp",
  },
  {
    id: "g6",
    category: "Dining & Evenings",
    title: "Morning Masala Chai & Kumaoni Kitchen",
    caption: "Freshly brewed ginger-cardamom chai and regional Kumaoni comfort fare (representative image).",
    image: "/images/dining-kumaoni.webp",
  },
  {
    id: "g7",
    category: "Weddings & Courtyard",
    title: "Deodar Courtyard Celebrations",
    caption: "Intimate string-lit family dinners and hillside functions (representative image).",
    image: "/images/weddings-courtyard.webp",
  },
  {
    id: "g8",
    category: "Dining & Evenings",
    title: "Naini Lake & Twilight Pines",
    caption: "Mist over Naini Lake and evening hill stillness (representative image).",
    image: "/images/bonfire-twilight.webp",
  },
] as const;

export const DAY_STORY_CHAPTERS = [
  {
    id: "dawn",
    time: "06:30 AM · Dawn",
    title: "Sunrise Chai on the Stone Terrace",
    body: "Step out to cool mountain air and hot ginger-cardamom chai while gold light touches the quiet waters of Naini Lake.",
    skyFrom: "#12343B",
    skyTo: "#5A6E6C",
    accent: "#D9A441",
    image: "/images/hero-naini-dawn.webp",
  },
  {
    id: "morning",
    time: "10:15 AM · Forenoon",
    title: "Wooden Rowboats on Naini Lake",
    body: "A four-minute stroll brings you to the Mallital boat stand for a slow morning glide past Naina Devi Temple and willow-lined banks.",
    skyFrom: "#1D4E59",
    skyTo: "#A9C4CA",
    accent: "#1F4D3A",
    image: "/images/naini-lake-mist.webp",
  },
  {
    id: "afternoon",
    time: "04:45 PM · Golden Hour",
    title: "Mall Road Walk & Kumaoni Snacks",
    body: "Wander Mall Road for hand-dipped Nainital candles and warm woollens before returning for hot masala chai and aloo ke gutke.",
    skyFrom: "#46352E",
    skyTo: "#9A3B26",
    accent: "#E9EEF0",
    image: "/images/dining-chai.webp",
  },
  {
    id: "night",
    time: "08:30 PM · Starlight",
    title: "Cedar Bonfire & Quiet Lake Lights",
    body: "As the hill chill settles in, gather by the courtyard hearth beneath tall deodars while town lights shimmer across the lake below.",
    skyFrom: "#0E1B1E",
    skyTo: "#16201E",
    accent: "#D9A441",
    image: "/images/bonfire-twilight.webp",
  },
] as const;

export function getRoomBySlug(slug: string): RoomConfig | undefined {
  return ROOMS.find((room) => room.slug === slug);
}

export function getMealPlanById(id: MealPlanId): MealPlanConfig {
  return MEAL_PLANS.find((m) => m.id === id) ?? MEAL_PLANS[0];
}
