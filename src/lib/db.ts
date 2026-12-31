import fs from 'fs';
import path from 'path';
import {
  Booking,
  Coupon,
  Enquiry,
  Facility,
  Hall,
  Package,
  AdditionalService,
  Review,
  SiteSettings,
  TimeSlot,
  User,
  GalleryItem,
  EventCategory,
  EventServiceItem,
  EventPackage,
  EventEnquiry,
  Quotation,
} from '@/types';
import { isPastISODate, isValidISODate, slotsConflict } from '@/lib/booking-rules';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  user: string;
  timestamp: string;
}

export interface DatabaseSchema {
  settings: SiteSettings;
  halls: Hall[];
  packages: Package[];
  services: AdditionalService[];
  facilities: Facility[];
  bookings: Booking[];
  enquiries: Enquiry[];
  reviews: Review[];
  coupons: Coupon[];
  users: User[];
  auditLogs: AuditLog[];
  gallery: GalleryItem[];
  eventCategories: EventCategory[];
  eventServices: EventServiceItem[];
  eventPackages: EventPackage[];
  eventEnquiries: EventEnquiry[];
  quotations: Quotation[];
}

const DEFAULT_ABOUT_CONTENT = {
  intro:
    'Akheel Events is a convention hall and event management business offering both venue booking and structured event planning services under one unified brand.',
  story:
    'Built around two connected divisions—Convention Hall Booking & Management and Event Planning & Management—Akheel Events simplifies celebration planning by giving families and organizations the flexibility to book our convention venue, engage our event planning team, or combine both into a seamless experience.',
  servicesOverview:
    'Whether you need an air-conditioned convention hall with dining and guest suites, dedicated coordination for decor, lighting, catering, and photography, or an end-to-end event plan, our team tailors every arrangement to your requirements.',
  approach:
    'Every enquiry begins with understanding your event date, guest count, preferred venue, and service requirements, followed by transparent availability checks, clear quotations, and structured execution.',
  whyChooseUs: [
    'Unified destination for Convention Hall Booking and Event Planning & Management',
    'Flexible journeys: book the venue alone, request event planning independently, or combine both',
    'Transparent slot availability checking with conflict-free booking confirmation',
    'Configurable event services and custom quotations tailored to your celebration scope',
  ],
  mission:
    'To provide dependable venue hospitality and thoughtful event coordination with clear communication and transparent pricing.',
  vision:
    'To be a trusted partner for families and organizations seeking well-organized convention venues and memorable event planning.',
};

const DEFAULT_DIVISIONS_CONTENT = {
  hallTitle: 'Convention Hall Booking & Management',
  hallSubtitle: 'Division 01 • Venue & Hospitality',
  hallDescription:
    'Explore our air-conditioned convention halls, dining plaza, and guest suites with real-time slot availability checking, curated venue packages, and instant booking requests.',
  hallHighlights: [
    'Grand Kalyana Mandapam, Mini AC Banquet Hall & Dining Plaza',
    'Live date & slot availability calendar (Morning, Evening & Full Day)',
    'Central AC, 125 kVA power backup, ample parking & AC guest suites',
    'Transparent hall packages & instant booking confirmation',
  ],
  eventTitle: 'Event Planning & Management',
  eventSubtitle: 'Division 02 • Planning & Coordination',
  eventDescription:
    'From weddings and receptions to corporate conferences and private celebrations, configure the exact event planning services you need and request a tailored quotation.',
  eventHighlights: [
    'Weddings, Receptions, Engagements, Birthdays & Corporate Events',
    'Configurable coordination for decor, lighting, sound, catering & media',
    'Works independently at your chosen venue or paired with our Convention Hall',
    'Structured enquiry workflow with itemized downloadable quotations',
  ],
};

const DEFAULT_SETTINGS: SiteSettings = {
  name: 'AKHEEL EVENTS',
  brandPositioning: 'Convention Hall & Event Management',
  monogram: 'AE',
  logoUrl: '/images/akheel-logo.jpg',
  tagline: 'Every Celebration Begins With the Perfect Plan.',
  heroHeadline: 'Every Celebration Begins With the Perfect Plan.',
  heroDescription:
    'From elegant convention hall bookings to complete event planning and management, Akheel Events helps make your special occasions memorable.',
  description:
    'Akheel Events is a convention hall and event management business offering air-conditioned venue booking and customizable event planning services in Tangutur, Prakasam District.',
  location: 'Tangutur, Prakasam District, Andhra Pradesh',
  address: 'Near Indian Petrol Station, Kondepi Road, Tangutur - 523274, Prakasam Dt., Andhra Pradesh',
  landmark: 'Adjacent to Indian Oil Petrol Station on Tangutur-Kondepi Main Road',
  phone: '+91 94402 58592',
  secondaryPhone: '+91 98481 23456',
  email: 'bookings@akheelevents.com',
  whatsapp: '+919440258592',
  googleMapsEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3844.7554900508937!2d80.0276126!3d15.3434375!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4b08c1cf12abbf%3A0x8e03280c4e7a31c4!2sCVR%20Convention%20hall!5e0!3m2!1sen!2sin!4v1713000000000!5m2!1sen!2sin',
  googleMapsLink:
    'https://www.google.com/maps/place/CVR+Convention+hall/@15.3434375,80.0276126,17z/data=!3m1!4b1!4m6!3m5!1s0x3a4b08c1cf12abbf:0x8e03280c4e7a31c4!8m2!3d15.3434375!4d80.0301875!16s%2Fg%2F11gh34gqhj',
  justdialUrl:
    'https://www.justdial.com/Prakasam/CVR-Convention-Hall-Indian-Petrol-Station-Tangutur/9999P8592-8592-250211143210-D5A4_BZDET',
  advancePercentage: 25,
  gstPercentage: 18,
  bufferHours: 2,
  cancellationNoticeDays: 15,
  refundPercentage: 80,
  primaryColor: '#F4C7CC',
  accentColor: '#142347',
  aboutContent: DEFAULT_ABOUT_CONTENT,
  divisionsContent: DEFAULT_DIVISIONS_CONTENT,
  socialLinks: {
    instagram: '',
    facebook: '',
    youtube: '',
    twitter: '',
  },
};

const DEFAULT_HALLS: Hall[] = [
  {
    id: 'hall-grand-kalyana',
    slug: 'grand-kalyana-mandapam',
    name: 'Grand Kalyana Mandapam (Royal Hall)',
    tagline: 'Imperial grandeur for auspicious weddings & grand receptions',
    description:
      'Our flagship 12,000 sq.ft pillar-free auditorium designed for spectacular South Indian weddings. Equipped with central chilled-water AC, acoustic sound proofing, 45-foot elevated mandapam stage, royal crystal chandeliers, and polished Italian marble flooring.',
    capacitySeated: 950,
    capacityFloating: 1500,
    diningCapacity: 450,
    dimensions: '120 ft x 100 ft',
    areaSqFt: 12000,
    heightFt: 24,
    basePriceMorning: 85000,
    basePriceEvening: 110000,
    basePriceFullDay: 175000,
    weekendSurchargePercent: 10,
    images: [
      '/images/hero_mandapam.jpg',
      '/images/reception_stage.jpg',
      '/images/exterior_facade.jpg',
      '/images/bridal_suite.jpg',
    ],
    features: [
      'Pillarless Panoramic Viewing for All Guests',
      '45ft x 22ft Elevated Mandapam Stage with Rigging',
      'High-Tonnage Central Chilled-Water AC',
      '125 kVA Silent Generator Backup (Zero Blackouts)',
      'Direct Access to 4 Luxury AC Green Rooms',
      'Acoustic Ceiling & Cordless Digital Audio',
      'Dedicated VIP Lounge & Entrance Gate',
      'High-Speed Wi-Fi Zone for Live Streaming',
    ],
    layouts: ['Mandapam', 'Banquet', 'Theatre', 'Classroom'],
    parkingCapacityCars: 120,
    parkingCapacityBikes: 300,
    roomsIncluded: 4,
    isPopular: true,
  },
  {
    id: 'hall-mini-banquet',
    slug: 'sannidhi-mini-banquet',
    name: 'Sannidhi Mini AC Banquet Hall',
    tagline: 'Intimate elegance for engagements, sangeet, birthdays & corporate meets',
    description:
      'A stylish 4,500 sq.ft air-conditioned banquet hall tailored for medium gatherings, engagements, birthday milestones, half-saree ceremonies, and corporate seminars. Features customizable warm LED lighting, dedicated buffet bay, and integrated AV projector setup.',
    capacitySeated: 320,
    capacityFloating: 500,
    diningCapacity: 200,
    dimensions: '75 ft x 60 ft',
    areaSqFt: 4500,
    heightFt: 16,
    basePriceMorning: 35000,
    basePriceEvening: 45000,
    basePriceFullDay: 70000,
    weekendSurchargePercent: 5,
    images: [
      '/images/mini_hall.jpg',
      '/images/reception_stage.jpg',
      '/images/bridal_suite.jpg',
    ],
    features: [
      'Central High-Efficiency Air Conditioning',
      'Compact Raised Stage with LED Backlight',
      '2 Deluxe AC Dressing Rooms Included',
      'Dedicated Sound & Wireless Mic System',
      'Adjacent Buffet Serving Area',
      'Wheelchair Accessible Ground-Floor Entry',
    ],
    layouts: ['Banquet', 'Theatre', 'U-Shape', 'Classroom'],
    parkingCapacityCars: 60,
    parkingCapacityBikes: 150,
    roomsIncluded: 2,
    isPopular: false,
  },
  {
    id: 'hall-dining-plaza',
    slug: 'annapoorna-dining-plaza',
    name: 'Annapoorna Royal Dining & Lawn Plaza',
    tagline: 'Hygienic, massive dining hall with commercial stainless steel kitchen',
    description:
      'Dedicated 6,000 sq.ft banquet dining facility serving up to 500 seated guests per batch. Features hygienic anti-skid granite flooring, commercial industrial kitchen with separate vegetarian and non-vegetarian cooking bays, automated dishwashing zone, and dedicated beverage counters.',
    capacitySeated: 500,
    capacityFloating: 750,
    diningCapacity: 500,
    dimensions: '100 ft x 60 ft',
    areaSqFt: 6000,
    heightFt: 18,
    basePriceMorning: 30000,
    basePriceEvening: 40000,
    basePriceFullDay: 60000,
    weekendSurchargePercent: 5,
    images: ['/images/dining_hall.jpg', '/images/exterior_facade.jpg'],
    features: [
      '500 Seated Guests Simultaneous Dining Capacity',
      'Heavy Duty Commercial Gas Pipelines & Steam Cooking',
      'Separate Veg and Non-Veg Food Prep & Wash Areas',
      'Treated RO Mineral Water Pipeline to All Tables',
      'Exhaust Ventilation & Rapid Air Circulation',
      'Spacious Hand-wash Stations with 24/7 Water Supply',
    ],
    layouts: ['Dining', 'Banquet'],
    parkingCapacityCars: 80,
    parkingCapacityBikes: 200,
    roomsIncluded: 1,
    isPopular: false,
  },
];

const DEFAULT_PACKAGES: Package[] = [
  {
    id: 'pkg-silver',
    name: 'Silver Classic Package',
    badge: 'Budget Friendly',
    description:
      'Essential venue rental with standard lighting, AC cooling, green rooms, sound setup, and generator backup.',
    price: 65000,
    hallId: 'hall-grand-kalyana',
    hallName: 'Grand Kalyana Mandapam (Royal Hall)',
    duration: 'Morning',
    guestCapacity: 500,
    isActive: true,
    includedServices: [
      'Hall Rental (Morning or Evening Slot - 6 Hours)',
      'Full Central Air Conditioning for Event Duration',
      'Standard Stage Lighting & Ambient Chandeliers',
      '2 AC Bridal/Groom Dressing Rooms',
      '125 kVA Generator Backup with Fuel Included',
      'Basic PA Sound System with 2 Cordless Mics',
      'Dedicated Cleaning & Sanitation Staff',
      'Security Marshals at Gate & Parking',
    ],
  },
  {
    id: 'pkg-gold',
    name: 'Gold Elegance Package',
    badge: 'Most Popular',
    description:
      'Our most preferred wedding & reception bundle including floral stage decor, welcome arch, dining hall access, and 4 AC rooms.',
    price: 135000,
    hallId: 'hall-grand-kalyana',
    hallName: 'Grand Kalyana Mandapam (Royal Hall)',
    duration: 'Full Day',
    guestCapacity: 900,
    isPopular: true,
    isActive: true,
    includedServices: [
      'Full 14-Hour Access to Grand Hall & Dining Plaza',
      'Exquisite Fresh Floral Mandapam / Stage Decoration',
      'Royal Welcome Arch & Red Carpet Walkway',
      'High-Tonnage Central AC across Hall & Dining',
      '4 Deluxe AC Guest Suites with Attached Baths',
      'Professional Acoustic Sound System & Stage Lights',
      '100% Uninterrupted Power Backup (Genset Included)',
      'Annapoorna Dining Hall with Commercial Kitchen Access',
      'Valet Parking Assistance & 6 Traffic Attendants',
      'Dedicated On-Site Event Supervisor',
    ],
  },
  {
    id: 'pkg-platinum',
    name: 'Platinum Royal Wedding',
    badge: 'Royal Grandeur',
    description:
      'The ultimate royal wedding package covering full 24-hour campus exclusivity, grand LED wall, designer decor, 8 luxury suites, and valet.',
    price: 240000,
    hallId: 'hall-grand-kalyana',
    hallName: 'Grand Kalyana Mandapam (Royal Hall)',
    duration: 'Full Day',
    guestCapacity: 1500,
    isActive: true,
    includedServices: [
      '24-Hour Exclusive Access to Entire Convention Campus',
      'Custom Designer Wedding Mandapam Decor with Exotic Florals',
      'High-Definition P3 LED Video Wall (20 ft x 10 ft)',
      'Intelligent Moving-Head Sharpy Stage Lighting Rig',
      'All 8 Luxury AC Guest Suites & Bridal Salons',
      'Full Access to Dining Hall & Commercial Kitchen Bay',
      'Complete Acoustic Surround Sound with Live Band Setup',
      'Full Valet Parking Team with Dedicated Drivers',
      'Continuous 125 kVA Generator Running with Zero Downtime',
      'Dedicated Senior Facility Manager & Hospitality Concierge',
      'Complimentary Early Access for Decorator Setup',
    ],
  },
  {
    id: 'pkg-corporate',
    name: 'Corporate & Conference Conclave',
    badge: 'Business',
    description:
      'Professional setup for seminars, annual general meetings, corporate retreats, and institutional conventions.',
    price: 48000,
    hallId: 'hall-mini-banquet',
    hallName: 'Sannidhi Mini AC Banquet Hall',
    duration: 'Morning',
    guestCapacity: 300,
    isActive: true,
    includedServices: [
      '8-Hour Seminar Setup in Mini Banquet or Main Hall',
      'High-Lumen HD Projector & Motorized 150-inch Screen',
      'Podium with Gooseneck Mics and Collar Lapel Mics',
      'Classroom or Theatre Seating Arrangement',
      'Dedicated High-Speed Fiber Internet for Streaming',
      'Dining Hall Access for Buffet Lunch & High-Tea',
      'Continuous AC & Generator Backup',
      'Stationery Table & Registration Desk Setup',
    ],
  },
];

const DEFAULT_SERVICES: AdditionalService[] = [
  {
    id: 'srv-decor-mandapam',
    name: 'Royal Floral Mandapam & Stage Theme Decor',
    category: 'DECOR',
    price: 35000,
    priceUnit: 'flat',
    description:
      'Customized fresh jasmine, rose and marigold floral mandapam setup with gold pillars and entrance gate.',
    iconName: 'Sparkles',
  },
  {
    id: 'srv-led-wall',
    name: '20ft x 10ft P3 HD LED Video Wall',
    category: 'MEDIA',
    price: 18000,
    priceUnit: 'flat',
    description:
      'Ultra-bright live LED display for wedding telecast, couple portraits, live camera feed, and video playback.',
    iconName: 'Tv',
  },
  {
    id: 'srv-photo-video',
    name: 'Cinematic Photography & 4K Drone Coverage',
    category: 'MEDIA',
    price: 45000,
    priceUnit: 'flat',
    description:
      '2 Candid Photographers, 2 Traditional Videographers, 4K Drone camera shots, and edited wedding highlight film.',
    iconName: 'Camera',
  },
  {
    id: 'srv-extra-rooms',
    name: 'Set of 4 Luxury AC Guest Suites (24 hrs)',
    category: 'ROOMS',
    price: 8000,
    priceUnit: 'flat',
    description:
      'Fully furnished air-conditioned suites with queen bed, attached modern bath, hot water, and fresh linen.',
    iconName: 'BedDouble',
  },
  {
    id: 'srv-valet-parking',
    name: 'Valet Parking & Traffic Marshals (6 Staff)',
    category: 'SERVICES',
    price: 6000,
    priceUnit: 'flat',
    description:
      'Professional uniformed drivers and parking attendants managing seamless vehicular movement and safe parking.',
    iconName: 'Car',
  },
  {
    id: 'srv-catering-veg',
    name: 'Traditional South Indian Veg Feast (Per Plate)',
    category: 'CATERING',
    price: 380,
    priceUnit: 'per_guest',
    description: 'Authentic 24-item traditional plantain-leaf feast prepared on-site by master chefs.',
    iconName: 'Utensils',
  },
  {
    id: 'srv-sound-dj',
    name: 'Live Nadaswaram & Reception DJ Acoustic Setup',
    category: 'AUDIO',
    price: 12000,
    priceUnit: 'flat',
    description:
      'Traditional auspicious Nadaswaram troupe for wedding muhurtham and modern DJ console for evening reception.',
    iconName: 'Music',
  },
];

const DEFAULT_FACILITIES: Facility[] = [
  {
    id: 'fac-ac',
    title: 'Central Air Conditioning',
    category: 'Comfort',
    description:
      'High-tonnage central chilled-water air-conditioning keeping all 1,500 guests cool even in peak summer.',
    spec: '75 TR Central Chiller Plant',
    icon: 'Snowflake',
    badge: '100% Chilled',
  },
  {
    id: 'fac-generator',
    title: '125 kVA Silent Generator',
    category: 'Power',
    description:
      'Automated auto-mains failure (AMF) power backup ensuring seamless lighting and AC with 0-second blackout.',
    spec: '125 kVA Kirloskar Silent Genset',
    icon: 'Zap',
    badge: '0s Switchover',
  },
  {
    id: 'fac-parking',
    title: 'Massive Paved Parking Lot',
    category: 'Logistics',
    description:
      'Safe, gated campus parking accommodating 120+ cars and 300+ two-wheelers right off Tangutur highway.',
    spec: '120 Cars + 300 Bikes',
    icon: 'Car',
    badge: 'Free Valet Ready',
  },
  {
    id: 'fac-rooms',
    title: '8 AC Luxury Guest Suites',
    category: 'Hospitality',
    description:
      'Ultra-comfortable dressing rooms with full-length Hollywood mirrors, plush seating, and attached western baths.',
    spec: '8 Ensuite AC Rooms',
    icon: 'BedDouble',
    badge: 'Bridal Salons',
  },
  {
    id: 'fac-dining',
    title: '500-Seater Dining Hall',
    category: 'Dining',
    description:
      'Separate hygienic dining hall with granite tables, wash stations, and dedicated food service aisles.',
    spec: '500 Seated / Batch',
    icon: 'Utensils',
    badge: 'Stainless Steel',
  },
  {
    id: 'fac-kitchen',
    title: 'Modern Commercial Kitchen',
    category: 'Culinary',
    description:
      'Equipped with commercial LPG batteries, steam cauldrons, cold storage, and separate veg/non-veg bays.',
    spec: 'Industrial Capacity',
    icon: 'Flame',
    badge: 'Veg & Non-Veg',
  },
  {
    id: 'fac-stage',
    title: '45-Foot Royal Stage',
    category: 'Stage',
    description:
      'Raised platform stage engineered for traditional mandapams, heavy floral structures, and LED walls.',
    spec: '45 ft x 22 ft Elevated',
    icon: 'Crown',
    badge: 'Rigging Ready',
  },
  {
    id: 'fac-security',
    title: '24/7 CCTV & Security',
    category: 'Safety',
    description:
      'Comprehensive high-definition CCTV coverage across all gates, halls, dining, and parking with security staff.',
    spec: '32 HD Cameras + Guard Post',
    icon: 'ShieldCheck',
    badge: 'Guarded Campus',
  },
  {
    id: 'fac-access',
    title: 'Wheelchair Accessible',
    category: 'Accessibility',
    description:
      'Gentle slope ramps at all main entrance gates and accessible ground-floor restrooms for senior citizens.',
    spec: 'Barrier-Free Design',
    icon: 'Accessibility',
    badge: 'Senior Friendly',
  },
  {
    id: 'fac-wifi',
    title: 'High-Speed Fiber Wi-Fi',
    category: 'Connectivity',
    description:
      '300 Mbps broadband connectivity across the venue for live YouTube wedding streaming and guest convenience.',
    spec: '300 Mbps Mesh Wi-Fi',
    icon: 'Wifi',
    badge: 'Free Access',
  },
];

const DEFAULT_EVENT_SERVICES: EventServiceItem[] = [
  {
    id: 'esrv-planning',
    name: 'Event Planning & Coordination',
    categoryLabel: 'Planning',
    description:
      'End-to-end timeline planning, vendor scheduling, checklist management, and on-site event coordination.',
    iconName: 'ClipboardCheck',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'esrv-venue',
    name: 'Venue Arrangement & Seating Layout',
    categoryLabel: 'Venue',
    description:
      'Seating plan layout (Mandapam, Banquet, Theatre, or Dining), entrance setup, and VIP lounge arrangement.',
    iconName: 'Building2',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'esrv-stage',
    name: 'Stage & Backdrop Decoration',
    categoryLabel: 'Decor',
    description:
      'Custom themed stage setups, wedding mandapams, photo booths, and welcome archways tailored to your occasion.',
    iconName: 'Sparkles',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'esrv-floral',
    name: 'Floral Decoration',
    categoryLabel: 'Decor',
    description:
      'Fresh flower arrangements for mandapams, aisle walkways, centerpieces, garlands, and entrance arches.',
    iconName: 'Flower2',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'esrv-lighting',
    name: 'Lighting Arrangements',
    categoryLabel: 'Production',
    description:
      'Ambient warm chandeliers, stage spotlights, architectural facade illumination, and fairy light canopies.',
    iconName: 'Sun',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'esrv-sound',
    name: 'Sound & Entertainment Coordination',
    categoryLabel: 'Audio & Entertainment',
    description:
      'Acoustic PA systems, cordless microphones, traditional Nadaswaram, DJ setups, and live entertainment coordination.',
    iconName: 'Music',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'esrv-catering',
    name: 'Catering Coordination',
    categoryLabel: 'Catering',
    description:
      'Menu consultation, buffet counter layout, dining service flow, and coordination with catering teams.',
    iconName: 'Utensils',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'esrv-media',
    name: 'Photography & Videography Coordination',
    categoryLabel: 'Media',
    description:
      'Coordination of candid photography, traditional videography, LED wall live feeds, and ceremonial highlight coverage.',
    iconName: 'Camera',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'esrv-guest',
    name: 'Guest Management & Hospitality',
    categoryLabel: 'Hospitality',
    description:
      'Guest welcome desk, room allocation coordination, seating guidance, and parking/valet traffic management.',
    iconName: 'Users',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'esrv-execution',
    name: 'Event Setup & On-Site Execution',
    categoryLabel: 'Operations',
    description:
      'Pre-event setup supervision, ritual/program cue management, vendor handoffs, and smooth wrap-up.',
    iconName: 'CheckCircle2',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
];

const DEFAULT_EVENT_CATEGORIES: EventCategory[] = [
  {
    id: 'ecat-weddings',
    slug: 'weddings',
    title: 'Weddings',
    description:
      'Comprehensive wedding planning from muhurtham mandapam styling and guest hospitality to ritual timelines and dining coordination.',
    coverImage: '/images/hero_mandapam.jpg',
    galleryImages: ['/images/hero_mandapam.jpg', '/images/mandapam_kalasam.jpg'],
    availableServiceIds: [
      'esrv-planning',
      'esrv-venue',
      'esrv-stage',
      'esrv-floral',
      'esrv-lighting',
      'esrv-sound',
      'esrv-catering',
      'esrv-media',
      'esrv-guest',
      'esrv-execution',
    ],
    isActive: true,
    displayOrder: 1,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'ecat-receptions',
    slug: 'receptions',
    title: 'Receptions',
    description:
      'Elegant evening reception setups featuring designer floral backdrops, warm lighting, music coordination, and structured buffet hospitality.',
    coverImage: '/images/reception_stage.jpg',
    galleryImages: ['/images/reception_stage.jpg', '/images/sangeet_stage.jpg'],
    availableServiceIds: [
      'esrv-planning',
      'esrv-stage',
      'esrv-floral',
      'esrv-lighting',
      'esrv-sound',
      'esrv-catering',
      'esrv-media',
      'esrv-execution',
    ],
    isActive: true,
    displayOrder: 2,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'ecat-engagements',
    slug: 'engagements',
    title: 'Engagements',
    description:
      'Intimate and joyful engagement and sangeet celebrations with curated stage aesthetics, seating layouts, and family hospitality.',
    coverImage: '/images/mini_hall.jpg',
    galleryImages: ['/images/mini_hall.jpg', '/images/sangeet_stage.jpg'],
    availableServiceIds: [
      'esrv-planning',
      'esrv-venue',
      'esrv-stage',
      'esrv-floral',
      'esrv-lighting',
      'esrv-sound',
      'esrv-media',
    ],
    isActive: true,
    displayOrder: 3,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'ecat-birthdays',
    slug: 'birthdays',
    title: 'Birthdays',
    description:
      'Custom birthday celebration planning with themed backdrops, lighting, entertainment coordination, and banquet dining arrangements.',
    coverImage: '/images/sangeet_stage.jpg',
    galleryImages: ['/images/sangeet_stage.jpg', '/images/mini_hall.jpg'],
    availableServiceIds: [
      'esrv-planning',
      'esrv-stage',
      'esrv-lighting',
      'esrv-sound',
      'esrv-catering',
      'esrv-media',
      'esrv-execution',
    ],
    isActive: true,
    displayOrder: 4,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'ecat-anniversaries',
    slug: 'anniversaries',
    title: 'Anniversaries',
    description:
      'Milestone anniversary and Shashtipoorthi celebrations planned with dignified decor, family seating, and seamless hospitality.',
    coverImage: '/images/mandapam_kalasam.jpg',
    galleryImages: ['/images/mandapam_kalasam.jpg', '/images/reception_stage.jpg'],
    availableServiceIds: [
      'esrv-planning',
      'esrv-venue',
      'esrv-floral',
      'esrv-catering',
      'esrv-media',
      'esrv-guest',
    ],
    isActive: true,
    displayOrder: 5,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'ecat-corporate',
    slug: 'corporate-events',
    title: 'Corporate Events',
    description:
      'Professional organization for corporate gatherings, annual meets, product showcases, and award nights with AV and seating precision.',
    coverImage: '/images/grand_auditorium.jpg',
    galleryImages: ['/images/grand_auditorium.jpg', '/images/entrance_lobby.jpg'],
    availableServiceIds: [
      'esrv-planning',
      'esrv-venue',
      'esrv-lighting',
      'esrv-sound',
      'esrv-catering',
      'esrv-guest',
      'esrv-execution',
    ],
    isActive: true,
    displayOrder: 6,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'ecat-conferences',
    slug: 'conferences',
    title: 'Conferences',
    description:
      'Structured conference planning including stage podiums, registration desks, audio-visual setups, and delegate dining.',
    coverImage: '/images/grand_auditorium.jpg',
    galleryImages: ['/images/grand_auditorium.jpg'],
    availableServiceIds: [
      'esrv-planning',
      'esrv-venue',
      'esrv-sound',
      'esrv-catering',
      'esrv-guest',
      'esrv-execution',
    ],
    isActive: true,
    displayOrder: 7,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'ecat-seminars',
    slug: 'seminars',
    title: 'Seminars',
    description:
      'Focused academic, institutional, and business seminars supported with theatre or classroom seating and presentation coordination.',
    coverImage: '/images/mini_hall.jpg',
    galleryImages: ['/images/mini_hall.jpg'],
    availableServiceIds: [
      'esrv-planning',
      'esrv-venue',
      'esrv-sound',
      'esrv-catering',
      'esrv-execution',
    ],
    isActive: true,
    displayOrder: 8,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'ecat-cultural',
    slug: 'cultural-events',
    title: 'Cultural Events',
    description:
      'Traditional ceremonies, half-saree functions, community gatherings, and cultural programs with stage and sound coordination.',
    coverImage: '/images/entrance_lobby.jpg',
    galleryImages: ['/images/entrance_lobby.jpg', '/images/hero_mandapam.jpg'],
    availableServiceIds: [
      'esrv-planning',
      'esrv-venue',
      'esrv-stage',
      'esrv-floral',
      'esrv-sound',
      'esrv-catering',
      'esrv-execution',
    ],
    isActive: true,
    displayOrder: 9,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'ecat-private',
    slug: 'private-celebrations',
    title: 'Private Celebrations',
    description:
      'Tailored planning for family reunions, naming ceremonies, and private milestone dinners with flexible service options.',
    coverImage: '/images/dining_buffet.jpg',
    galleryImages: ['/images/dining_buffet.jpg', '/images/dining_hall.jpg'],
    availableServiceIds: [
      'esrv-planning',
      'esrv-stage',
      'esrv-catering',
      'esrv-guest',
      'esrv-execution',
    ],
    isActive: true,
    displayOrder: 10,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'ecat-custom',
    slug: 'custom-events',
    title: 'Custom Events',
    description:
      'Bespoke multi-day or specialized events designed from your exact requirements, venue choice, and service preferences.',
    coverImage: '/images/exterior_facade.jpg',
    galleryImages: ['/images/exterior_facade.jpg', '/images/grand_entrance.jpg'],
    availableServiceIds: [
      'esrv-planning',
      'esrv-venue',
      'esrv-stage',
      'esrv-floral',
      'esrv-lighting',
      'esrv-sound',
      'esrv-catering',
      'esrv-media',
      'esrv-guest',
      'esrv-execution',
    ],
    isActive: true,
    displayOrder: 11,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
];

const DEFAULT_EVENT_PACKAGES: EventPackage[] = [
  {
    id: 'epkg-wedding-custom',
    name: 'Complete Wedding Planning & Coordination',
    eventCategoryId: 'ecat-weddings',
    eventCategoryName: 'Weddings',
    badge: 'Customizable',
    description:
      'Full-scope wedding coordination covering mandapam styling, lighting, sound, catering coordination, and guest management—tailored after requirement review.',
    includedServices: [
      'Dedicated Event Planning & Timeline Coordination',
      'Stage & Floral Mandapam Decoration Coordination',
      'Lighting & Acoustic Sound Arrangement',
      'Catering & Dining Flow Supervision',
      'Guest Welcome & On-Site Execution',
    ],
    optionalAddons: [
      'Photography & Videography Coordination',
      'Valet Parking & Guest Suite Allocation',
      'Multi-Day Pre-Wedding Event Setup',
    ],
    pricingType: 'CUSTOM_QUOTE',
    images: ['/images/hero_mandapam.jpg'],
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'epkg-reception-custom',
    name: 'Signature Reception & Sangeet Setup',
    eventCategoryId: 'ecat-receptions',
    eventCategoryName: 'Receptions',
    badge: 'Popular Request',
    description:
      'Tailored evening reception styling with floral backdrop, stage lighting, DJ/sound coordination, and dining management.',
    includedServices: [
      'Reception Stage & Backdrop Design Coordination',
      'Floral & Entrance Arch Arrangements',
      'Sound, Mic & Entertainment Coordination',
      'Buffet Layout & On-Site Supervision',
    ],
    optionalAddons: [
      'HD LED Video Wall Setup',
      'Candid Photography & Highlight Film',
    ],
    pricingType: 'CUSTOM_QUOTE',
    images: ['/images/reception_stage.jpg'],
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'epkg-corporate-custom',
    name: 'Corporate Conclave & Seminar Management',
    eventCategoryId: 'ecat-corporate',
    eventCategoryName: 'Corporate Events',
    badge: 'Business',
    description:
      'Structured corporate event coordination including seating layout, stage AV setup, delegate registration, and hospitality.',
    includedServices: [
      'Venue Seating & Podium Layout Arrangement',
      'Audio-Visual, Projector & Mic Coordination',
      'Delegate Registration & Guest Management',
      'Refreshments & Lunch Catering Coordination',
    ],
    optionalAddons: [
      'Event Photography & Live Streaming Support',
      'Custom Stage Branding Backdrop',
    ],
    pricingType: 'CUSTOM_QUOTE',
    images: ['/images/grand_auditorium.jpg'],
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
];

const DEFAULT_EVENT_ENQUIRIES: EventEnquiry[] = [
  {
    id: 'eenq-101',
    enquiryNumber: 'AE-ENQ-2026-1001',
    enquiryType: 'COMPLETE_SOLUTION',
    customerName: 'M. Anjaneyulu',
    customerPhone: '+91 97011 44556',
    customerEmail: 'anjaneyulu.m@example.com',
    eventCategory: 'Weddings',
    preferredDate: '2026-12-14',
    guestCount: 1100,
    preferredLocation: 'Akheel Events Convention Hall (Tangutur)',
    hallId: 'hall-grand-kalyana',
    hallName: 'Grand Kalyana Mandapam (Royal Hall)',
    timeSlot: 'FULL_DAY',
    requiredServiceIds: ['esrv-planning', 'esrv-stage', 'esrv-floral', 'esrv-catering'],
    requiredServiceNames: [
      'Event Planning & Coordination',
      'Stage & Backdrop Decoration',
      'Floral Decoration',
      'Catering Coordination',
    ],
    estimatedBudget: 'Custom Quotation Requested',
    additionalRequirements:
      'Looking for convention hall booking combined with wedding mandapam decor and catering coordination.',
    status: 'DISCUSSION',
    internalNotes: 'Discussed requirements on call. Preparing combined hall + decor quotation.',
    createdAt: '2026-10-11T09:15:00Z',
    updatedAt: '2026-10-12T10:00:00Z',
  },
];

const DEFAULT_QUOTATIONS: Quotation[] = [
  {
    id: 'qtn-101',
    quotationNumber: 'AE-QTN-2026-1001',
    enquiryId: 'eenq-101',
    customerName: 'M. Anjaneyulu',
    customerPhone: '+91 97011 44556',
    customerEmail: 'anjaneyulu.m@example.com',
    eventCategory: 'Weddings',
    eventDate: '2026-12-14',
    guestCount: 1100,
    location: 'Akheel Events Convention Hall, Tangutur',
    hallId: 'hall-grand-kalyana',
    hallName: 'Grand Kalyana Mandapam (Royal Hall)',
    lineItems: [
      {
        id: 'li-1',
        title: 'Event Planning & On-Site Coordination',
        category: 'Planning',
        quantity: 1,
        unitPrice: 25000,
        total: 25000,
      },
      {
        id: 'li-2',
        title: 'Floral Mandapam & Stage Backdrop Setup',
        category: 'Decor',
        quantity: 1,
        unitPrice: 45000,
        total: 45000,
      },
    ],
    additionalCharges: [
      {
        id: 'chg-1',
        label: 'Lighting & Sound Coordination',
        amount: 12000,
      },
    ],
    discountAmount: 2000,
    discountNote: 'Early Planning Courtesy Discount',
    taxPercent: 18,
    taxAmount: 14400,
    subtotal: 82000,
    finalAmount: 94400,
    termsAndConditions:
      '1. This quotation is an estimate and does not constitute a confirmed booking.\n2. Confirmation is subject to formal approval, venue slot availability check, and advance payment.\n3. Final service quantities may be adjusted prior to event sign-off.',
    validTill: '2026-11-30',
    status: 'SENT',
    notes: 'Drafted for customer review.',
    createdAt: '2026-10-12T11:00:00Z',
    updatedAt: '2026-10-12T11:00:00Z',
  },
];

const DEFAULT_BOOKINGS: Booking[] = [
  {
    id: 'book-101',
    bookingNumber: 'CVR-2026-0891',
    hallId: 'hall-grand-kalyana',
    hallName: 'Grand Kalyana Mandapam (Royal Hall)',
    customerName: 'Koteswara Rao Chowdary',
    customerEmail: 'koteswara.rao@example.com',
    customerPhone: '+91 98480 11223',
    customerAddress: 'Kondepi Road, Tangutur, Prakasam Dt.',
    customerNotes: 'Bride family arrival at 5 AM. Need 4 extra AC rooms unlocked early.',
    eventType: 'Royal Wedding & Reception',
    eventDate: '2026-10-25',
    timeSlot: 'FULL_DAY',
    guestCount: 1200,
    packageId: 'pkg-platinum',
    packageName: 'Platinum Royal Wedding',
    selectedServices: [
      { id: 'srv-led-wall', name: '20ft x 10ft P3 HD LED Video Wall', price: 18000 },
      { id: 'srv-valet-parking', name: 'Valet Parking & Traffic Marshals (6 Staff)', price: 6000 },
    ],
    pricing: {
      hallBasePrice: 175000,
      packagePrice: 240000,
      servicesTotal: 24000,
      subtotal: 264000,
      discountAmount: 13200,
      discountCode: 'CVRWELCOME',
      taxableAmount: 250800,
      gstPercent: 18,
      gstAmount: 45144,
      grandTotal: 295944,
      advanceRequired: 73986,
      advancePaid: 73986,
      balanceRemaining: 221958,
    },
    bookingStatus: 'CONFIRMED',
    paymentStatus: 'PARTIAL',
    paymentMethod: 'UPI / Netbanking',
    transactionId: 'TXN-RAZOR-998241',
    internalNotes: 'VIP Event. Police permission obtained for evening music.',
    createdAt: '2026-10-01T10:30:00Z',
    updatedAt: '2026-10-02T14:15:00Z',
  },
  {
    id: 'book-102',
    bookingNumber: 'CVR-2026-0914',
    hallId: 'hall-grand-kalyana',
    hallName: 'Grand Kalyana Mandapam (Royal Hall)',
    customerName: 'Srinivasa Reddy V',
    customerEmail: 'srinivas.reddy@example.com',
    customerPhone: '+91 94412 88765',
    customerAddress: 'Lawyerpet, Ongole, Prakasam Dt.',
    customerNotes: 'Engagement ceremony followed by dinner buffet.',
    eventType: 'Engagement & Sangeet',
    eventDate: '2026-11-08',
    timeSlot: 'EVENING',
    guestCount: 650,
    packageId: 'pkg-gold',
    packageName: 'Gold Elegance Package',
    selectedServices: [
      { id: 'srv-sound-dj', name: 'Live Nadaswaram & Reception DJ Acoustic Setup', price: 12000 },
    ],
    pricing: {
      hallBasePrice: 110000,
      packagePrice: 135000,
      servicesTotal: 12000,
      subtotal: 147000,
      discountAmount: 5000,
      discountCode: 'FLAT5000',
      taxableAmount: 142000,
      gstPercent: 18,
      gstAmount: 25560,
      grandTotal: 167560,
      advanceRequired: 41890,
      advancePaid: 167560,
      balanceRemaining: 0,
    },
    bookingStatus: 'CONFIRMED',
    paymentStatus: 'PAID',
    paymentMethod: 'Razorpay Online',
    transactionId: 'pay_OnL9441288765',
    internalNotes: 'Full payment received upfront.',
    createdAt: '2026-10-05T12:00:00Z',
    updatedAt: '2026-10-05T12:05:00Z',
  },
  {
    id: 'book-103',
    bookingNumber: 'CVR-2026-0925',
    hallId: 'hall-mini-banquet',
    hallName: 'Sannidhi Mini AC Banquet Hall',
    customerName: 'Dr. Venkat Ramanujam',
    customerEmail: 'dr.ramanujam@example.com',
    customerPhone: '+91 98492 33445',
    customerAddress: 'Kothapet, Guntur',
    customerNotes: 'Medical Association Regional Conference & CME.',
    eventType: 'Corporate & Conference',
    eventDate: '2026-11-15',
    timeSlot: 'MORNING',
    guestCount: 220,
    packageId: 'pkg-corporate',
    packageName: 'Corporate & Conference Conclave',
    selectedServices: [],
    pricing: {
      hallBasePrice: 35000,
      packagePrice: 48000,
      servicesTotal: 0,
      subtotal: 48000,
      discountAmount: 0,
      taxableAmount: 48000,
      gstPercent: 18,
      gstAmount: 8640,
      grandTotal: 56640,
      advanceRequired: 14160,
      advancePaid: 14160,
      balanceRemaining: 42480,
    },
    bookingStatus: 'PENDING',
    paymentStatus: 'PARTIAL',
    paymentMethod: 'Bank Transfer / NEFT',
    transactionId: 'NEFT-AXIS-40192',
    internalNotes: 'Awaiting balance payment by Nov 10.',
    createdAt: '2026-10-10T16:20:00Z',
    updatedAt: '2026-10-10T16:20:00Z',
  },
];

const DEFAULT_ENQUIRIES: Enquiry[] = [
  {
    id: 'enq-1',
    name: 'M. Anjaneyulu',
    email: 'anjaneyulu.m@example.com',
    phone: '+91 97011 44556',
    eventType: 'Daughter Wedding',
    tentativeDate: '2026-12-14',
    guestCount: 1100,
    message:
      'Looking for whole campus booking for wedding and reception. Please let me know catering options and decorator contact.',
    status: 'CONTACTED',
    notes: 'Called customer on 12-Oct. Sent brochure via WhatsApp.',
    createdAt: '2026-10-11T09:15:00Z',
  },
  {
    id: 'enq-2',
    name: 'Prasad Babu Naidu',
    email: 'prasad.naidu@example.com',
    phone: '+91 99890 22334',
    eventType: 'Half-Saree Function',
    tentativeDate: '2026-11-28',
    guestCount: 350,
    message: 'Interested in Sannidhi Mini Banquet for afternoon function and lunch for 350 guests.',
    status: 'NEW',
    createdAt: '2026-10-13T18:40:00Z',
  },
  {
    id: 'enq-3',
    name: 'Vignan Educational Society',
    email: 'events@vignan.edu',
    phone: '+91 86860 77889',
    eventType: 'Annual Alumni & Awards Meet',
    tentativeDate: '2026-12-20',
    guestCount: 800,
    message: 'Require auditorium layout with projector, high-speed sound and dining hall for 800 attendees.',
    status: 'FOLLOW_UP',
    notes: 'Quotation sent for Platinum package with discount.',
    createdAt: '2026-10-08T11:00:00Z',
  },
];

const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    customerName: 'Ch. Venkata Subba Rao',
    rating: 5,
    eventType: 'Grand Wedding',
    eventDate: 'September 2026',
    comment:
      'The central AC in the main hall was super chilled despite hot afternoon weather. The stage is enormous, and parking for over 100 cars right near Tangutur Indian Petrol Station made it very convenient for our guests traveling from Ongole and Guntur.',
    location: 'Tangutur / Ongole',
    isApproved: true,
    createdAt: '2026-09-28T10:00:00Z',
  },
  {
    id: 'rev-2',
    customerName: 'P. Madhavi Latha',
    rating: 5,
    eventType: 'Reception & Sangeet',
    eventDate: 'August 2026',
    comment:
      'The lighting and chandeliers in the main mandapam look royally opulent in all our 4K video shoots! Bridal suites are very clean, luxury hotel standard with proper vanity mirrors. Management was extremely polite and supportive throughout our 2-day stay.',
    location: 'Guntur',
    isApproved: true,
    createdAt: '2026-09-02T15:30:00Z',
  },
  {
    id: 'rev-3',
    customerName: 'Ramesh Babu G',
    rating: 5,
    eventType: 'Engagement & Dinner',
    eventDate: 'July 2026',
    comment:
      'We booked the Sannidhi Mini Hall and Annapoorna Dining Hall. The kitchen facilities are top notch, stainless steel gas pipelines and steam pots made catering very swift for 400 people. Clean restrooms and broad wheelchair ramps for my grandparents.',
    location: 'Singarayakonda / Prakasam',
    isApproved: true,
    createdAt: '2026-07-20T12:00:00Z',
  },
];

const DEFAULT_COUPONS: Coupon[] = [
  {
    code: 'CVRWELCOME',
    discountType: 'PERCENT',
    value: 5,
    minAmount: 50000,
    validTill: '2026-12-31',
    active: true,
  },
  {
    code: 'AKHEELWELCOME',
    discountType: 'PERCENT',
    value: 5,
    minAmount: 50000,
    validTill: '2027-12-31',
    active: true,
  },
  {
    code: 'ROYAL10',
    discountType: 'PERCENT',
    value: 10,
    minAmount: 150000,
    validTill: '2026-12-31',
    active: true,
  },
  {
    code: 'FLAT5000',
    discountType: 'FIXED',
    value: 5000,
    minAmount: 40000,
    validTill: '2026-12-31',
    active: true,
  },
];

const DEFAULT_USERS: User[] = [
  {
    id: 'user-admin',
    name: 'Akheel Events Administrator',
    email: 'admin@akheelevents.com',
    phone: '+91 94402 58592',
    role: 'ADMIN',
    passwordHash: 'admin123',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'user-admin-legacy',
    name: 'Convention Hall Administrator',
    email: 'admin@cvrconvention.com',
    phone: '+91 94402 58592',
    role: 'ADMIN',
    passwordHash: 'admin123',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'user-manager',
    name: 'Event Planning Manager',
    email: 'manager@akheelevents.com',
    phone: '+91 98481 23456',
    role: 'MANAGER',
    passwordHash: 'manager123',
    isActive: true,
    createdAt: '2026-01-15T00:00:00Z',
  },
  {
    id: 'user-customer',
    name: 'Ravi Teja (Customer)',
    email: 'customer@cvrconvention.com',
    phone: '+91 98480 99887',
    role: 'CUSTOMER',
    passwordHash: 'customer123',
    isActive: true,
    createdAt: '2026-02-01T00:00:00Z',
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'g-1',
    title: 'Grand Royal Wedding Mandapam',
    category: 'Convention Hall',
    imageUrl: '/images/hero_mandapam.jpg',
    mediaType: 'image',
    caption: 'Lavishly decorated 45ft elevated floral stage with golden chandeliers and Italian marble hall.',
    isApproved: true,
    createdAt: '2026-10-01T10:00:00Z',
  },
  {
    id: 'g-2',
    title: 'Pillarless 1,500-Capacity Royal Auditorium',
    category: 'Convention Hall',
    imageUrl: '/images/grand_auditorium.jpg',
    mediaType: 'image',
    caption: '12,000 sq ft grand auditorium with golden false ceiling lighting and unobstructed guest sightlines.',
    isApproved: true,
    createdAt: '2026-10-01T10:05:00Z',
  },
  {
    id: 'g-3',
    title: 'Traditional Vedic Muhurtham Mandapam',
    category: 'Decorations',
    imageUrl: '/images/mandapam_kalasam.jpg',
    mediaType: 'image',
    caption: 'Sacred ceremonial altar adorned with golden Kalasams, brass deepam lamps, and fresh yellow marigold garlands.',
    isApproved: true,
    createdAt: '2026-10-01T10:10:00Z',
  },
  {
    id: 'g-4',
    title: 'Designer Floral Reception Stage',
    category: 'Decorations',
    imageUrl: '/images/reception_stage.jpg',
    mediaType: 'image',
    caption: 'Circular floral arch with pastel roses, fairy lights canopy, and royal couple couch.',
    isApproved: true,
    createdAt: '2026-10-01T10:15:00Z',
  },
  {
    id: 'g-5',
    title: 'Sangeet & Celebration Light Stage',
    category: 'Decorations',
    imageUrl: '/images/sangeet_stage.jpg',
    mediaType: 'image',
    caption: 'Vibrant celebration stage with illuminated fairy light drapery, floral ring arches, and majestic chandeliers.',
    isApproved: true,
    createdAt: '2026-10-01T10:20:00Z',
  },
  {
    id: 'g-6',
    title: 'Sannidhi Mini Banquet & Engagement Stage',
    category: 'Convention Hall',
    imageUrl: '/images/mini_hall.jpg',
    mediaType: 'image',
    caption: 'Cozy 350-capacity air-conditioned banquet hall set up for an intimate engagement ceremony.',
    isApproved: true,
    createdAt: '2026-10-01T10:25:00Z',
  },
  {
    id: 'g-7',
    title: 'Annapoorna Royal Dining Plaza',
    category: 'Convention Hall',
    imageUrl: '/images/dining_hall.jpg',
    mediaType: 'image',
    caption: '500-seater hygienic banquet dining with granite tables and stainless steel commercial buffet.',
    isApproved: true,
    createdAt: '2026-10-01T10:30:00Z',
  },
  {
    id: 'g-8',
    title: 'Imperial Buffet & Banquet Spread',
    category: 'Convention Hall',
    imageUrl: '/images/dining_buffet.jpg',
    mediaType: 'image',
    caption: 'Lavish food counters with copper and brass chafing dishes, live counters, and sparkling chandeliers.',
    isApproved: true,
    createdAt: '2026-10-01T10:35:00Z',
  },
  {
    id: 'g-9',
    title: 'Ensuite Luxury Bridal Dressing Salon',
    category: 'Convention Hall',
    imageUrl: '/images/bridal_suite.jpg',
    mediaType: 'image',
    caption: 'Hollywood illuminated vanity mirror, teakwood wardrobes, and private air-conditioned suite.',
    isApproved: true,
    createdAt: '2026-10-01T10:40:00Z',
  },
  {
    id: 'g-10',
    title: 'Executive Groom & VIP Rest Suite',
    category: 'Convention Hall',
    imageUrl: '/images/groom_suite.jpg',
    mediaType: 'image',
    caption: 'Ultra-luxurious dressing salon with teakwood furniture, full-length illuminated mirror, and velvet armchairs.',
    isApproved: true,
    createdAt: '2026-10-01T10:45:00Z',
  },
  {
    id: 'g-11',
    title: 'Illuminated Campus Facade at Twilight',
    category: 'Convention Hall',
    imageUrl: '/images/exterior_facade.jpg',
    mediaType: 'image',
    caption: 'Modern luxury architectural glass exterior with warm lighting and wide paved parking bays.',
    isApproved: true,
    createdAt: '2026-10-01T10:50:00Z',
  },
  {
    id: 'g-12',
    title: 'Imperial Reception Lobby & Chandelier Foyer',
    category: 'Convention Hall',
    imageUrl: '/images/entrance_lobby.jpg',
    mediaType: 'image',
    caption: 'Double-height entrance foyer with sparkling chandeliers, polished marble, and welcome desk.',
    isApproved: true,
    createdAt: '2026-10-01T10:55:00Z',
  },
  {
    id: 'g-13',
    title: 'Grand Highway Entrance Portico & Courtyard',
    category: 'Convention Hall',
    imageUrl: '/images/grand_entrance.jpg',
    mediaType: 'image',
    caption: 'Illuminated golden welcome arch, landscaped palm tree driveway, and dedicated valet parking bays.',
    isApproved: true,
    createdAt: '2026-10-01T11:00:00Z',
  },
];

let inMemoryDb: DatabaseSchema | null = null;

function getDbFilePath(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY) {
    const tmpDir = path.join('/tmp', 'akheel_events_data');
    return path.join(tmpDir, 'database.json');
  }
  return DB_FILE;
}

function migrateSchema(parsed: Partial<DatabaseSchema>): { data: DatabaseSchema; changed: boolean } {
  let changed = false;

  const existingSettings = (parsed.settings || {}) as Partial<SiteSettings>;
  const isLegacyBrand =
    existingSettings.name === 'CVR Convention Hall' ||
    existingSettings.name === 'AKHILA EVENTS';

  const mergedSettings: SiteSettings = {
    ...DEFAULT_SETTINGS,
    ...existingSettings,
    name: isLegacyBrand ? 'AKHEEL EVENTS' : existingSettings.name || DEFAULT_SETTINGS.name,
    brandPositioning: existingSettings.brandPositioning || DEFAULT_SETTINGS.brandPositioning,
    monogram: existingSettings.monogram || DEFAULT_SETTINGS.monogram,
    logoUrl: existingSettings.logoUrl || DEFAULT_SETTINGS.logoUrl,
    tagline: isLegacyBrand
      ? DEFAULT_SETTINGS.tagline
      : existingSettings.tagline || DEFAULT_SETTINGS.tagline,
    heroHeadline: existingSettings.heroHeadline || DEFAULT_SETTINGS.heroHeadline,
    heroDescription: existingSettings.heroDescription || DEFAULT_SETTINGS.heroDescription,
    aboutContent: {
      ...DEFAULT_ABOUT_CONTENT,
      ...(existingSettings.aboutContent || {}),
    },
    divisionsContent: {
      ...DEFAULT_DIVISIONS_CONTENT,
      ...(existingSettings.divisionsContent || {}),
    },
    socialLinks: {
      ...DEFAULT_SETTINGS.socialLinks,
      ...(existingSettings.socialLinks || {}),
    },
  };

  if (
    isLegacyBrand ||
    !existingSettings.logoUrl ||
    !existingSettings.aboutContent ||
    !existingSettings.divisionsContent
  ) {
    changed = true;
  }

  const users = Array.isArray(parsed.users) && parsed.users.length > 0 ? [...parsed.users] : [...DEFAULT_USERS];
  if (!users.some((u) => u.email.toLowerCase() === 'admin@akheelevents.com')) {
    users.unshift(DEFAULT_USERS[0]);
    changed = true;
  }

  const coupons =
    Array.isArray(parsed.coupons) && parsed.coupons.length > 0 ? [...parsed.coupons] : [...DEFAULT_COUPONS];
  if (!coupons.some((c) => c.code === 'AKHEELWELCOME')) {
    coupons.push(DEFAULT_COUPONS[1]);
    changed = true;
  }

  const gallery =
    Array.isArray(parsed.gallery) && parsed.gallery.length > 0
      ? parsed.gallery.map((g) => ({
          ...g,
          mediaType: g.mediaType || ('image' as const),
          isApproved: g.isApproved !== false,
        }))
      : DEFAULT_GALLERY;

  const eventCategories =
    Array.isArray(parsed.eventCategories) && parsed.eventCategories.length > 0
      ? parsed.eventCategories
      : DEFAULT_EVENT_CATEGORIES;
  if (!parsed.eventCategories || parsed.eventCategories.length === 0) changed = true;

  const eventServices =
    Array.isArray(parsed.eventServices) && parsed.eventServices.length > 0
      ? parsed.eventServices
      : DEFAULT_EVENT_SERVICES;
  if (!parsed.eventServices || parsed.eventServices.length === 0) changed = true;

  const eventPackages =
    Array.isArray(parsed.eventPackages) && parsed.eventPackages.length > 0
      ? parsed.eventPackages
      : DEFAULT_EVENT_PACKAGES;
  if (!parsed.eventPackages || parsed.eventPackages.length === 0) changed = true;

  const eventEnquiries = Array.isArray(parsed.eventEnquiries)
    ? parsed.eventEnquiries
    : DEFAULT_EVENT_ENQUIRIES;
  if (!parsed.eventEnquiries) changed = true;

  const quotations = Array.isArray(parsed.quotations) ? parsed.quotations : DEFAULT_QUOTATIONS;
  if (!parsed.quotations) changed = true;

  const data: DatabaseSchema = {
    settings: mergedSettings,
    halls: Array.isArray(parsed.halls) && parsed.halls.length > 0 ? parsed.halls : DEFAULT_HALLS,
    packages:
      Array.isArray(parsed.packages) && parsed.packages.length > 0 ? parsed.packages : DEFAULT_PACKAGES,
    services:
      Array.isArray(parsed.services) && parsed.services.length > 0 ? parsed.services : DEFAULT_SERVICES,
    facilities:
      Array.isArray(parsed.facilities) && parsed.facilities.length > 0
        ? parsed.facilities
        : DEFAULT_FACILITIES,
    bookings: Array.isArray(parsed.bookings) ? parsed.bookings : DEFAULT_BOOKINGS,
    enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : DEFAULT_ENQUIRIES,
    reviews: Array.isArray(parsed.reviews) ? parsed.reviews : DEFAULT_REVIEWS,
    coupons,
    users,
    auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
    gallery,
    eventCategories,
    eventServices,
    eventPackages,
    eventEnquiries,
    quotations,
  };

  return { data, changed };
}

function ensureDb(): DatabaseSchema {
  if (inMemoryDb) {
    return inMemoryDb;
  }

  const targetFile = getDbFilePath();

  // 1. Try reading target file
  if (fs.existsSync(targetFile)) {
    try {
      const raw = fs.readFileSync(targetFile, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
      const { data, changed } = migrateSchema(parsed);
      inMemoryDb = data;
      if (changed) {
        try {
          saveDb(data);
        } catch {}
      }
      return data;
    } catch (err) {
      console.warn('Error reading from targetFile, falling back to seed', err);
    }
  }

  // 2. Read project seed data from data/database.json
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
      const { data, changed } = migrateSchema(parsed);
      inMemoryDb = data;
      if (targetFile !== DB_FILE || changed) {
        try {
          saveDb(data);
        } catch {}
      }
      return data;
    } catch (err) {
      console.warn('Error reading default database file', err);
    }
  }

  // 3. Complete fallback with built-in default data
  const initialData: DatabaseSchema = {
    settings: DEFAULT_SETTINGS,
    halls: DEFAULT_HALLS,
    packages: DEFAULT_PACKAGES,
    services: DEFAULT_SERVICES,
    facilities: DEFAULT_FACILITIES,
    bookings: DEFAULT_BOOKINGS,
    enquiries: DEFAULT_ENQUIRIES,
    reviews: DEFAULT_REVIEWS,
    coupons: DEFAULT_COUPONS,
    users: DEFAULT_USERS,
    gallery: DEFAULT_GALLERY,
    eventCategories: DEFAULT_EVENT_CATEGORIES,
    eventServices: DEFAULT_EVENT_SERVICES,
    eventPackages: DEFAULT_EVENT_PACKAGES,
    eventEnquiries: DEFAULT_EVENT_ENQUIRIES,
    quotations: DEFAULT_QUOTATIONS,
    auditLogs: [
      {
        id: 'log-1',
        action: 'SYSTEM_INIT',
        details: 'AKHEEL EVENTS platform initialized with Convention Hall & Event Management divisions',
        user: 'System',
        timestamp: new Date().toISOString(),
      },
    ],
  };
  inMemoryDb = initialData;
  try {
    saveDb(initialData);
  } catch {}
  return initialData;
}

function saveDb(data: DatabaseSchema): void {
  inMemoryDb = data;
  const targetFile = getDbFilePath();
  try {
    const targetDir = path.dirname(targetFile);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    fs.writeFileSync(targetFile, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Filesystem write not permitted, maintaining in-memory database.', err);
  }
}

function pushAudit(data: DatabaseSchema, action: string, details: string, user = 'Admin') {
  data.auditLogs.unshift({
    id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    action,
    details,
    user,
    timestamp: new Date().toISOString(),
  });
  if (data.auditLogs.length > 200) {
    data.auditLogs = data.auditLogs.slice(0, 200);
  }
}

export const db = {
  getSettings(): SiteSettings {
    return ensureDb().settings;
  },

  updateSettings(newSettings: Partial<SiteSettings>): SiteSettings {
    const data = ensureDb();
    data.settings = {
      ...data.settings,
      ...newSettings,
      aboutContent: newSettings.aboutContent
        ? { ...(data.settings.aboutContent || DEFAULT_ABOUT_CONTENT), ...newSettings.aboutContent }
        : data.settings.aboutContent,
      divisionsContent: newSettings.divisionsContent
        ? {
            ...(data.settings.divisionsContent || DEFAULT_DIVISIONS_CONTENT),
            ...newSettings.divisionsContent,
          }
        : data.settings.divisionsContent,
      socialLinks: newSettings.socialLinks
        ? { ...(data.settings.socialLinks || {}), ...newSettings.socialLinks }
        : data.settings.socialLinks,
    };
    pushAudit(data, 'UPDATE_SETTINGS', 'Updated business branding, content & configuration');
    saveDb(data);
    return data.settings;
  },

  /* ---------------- HALLS ---------------- */
  getHalls(): Hall[] {
    return ensureDb().halls;
  },

  getHallById(id: string): Hall | undefined {
    return ensureDb().halls.find((h) => h.id === id || h.slug === id);
  },

  updateHall(id: string, updates: Partial<Hall>): Hall | undefined {
    const data = ensureDb();
    const index = data.halls.findIndex((h) => h.id === id);
    if (index === -1) return undefined;
    data.halls[index] = { ...data.halls[index], ...updates };
    pushAudit(data, 'UPDATE_HALL', `Updated hall "${data.halls[index].name}"`);
    saveDb(data);
    return data.halls[index];
  },

  /* ---------------- HALL PACKAGES ---------------- */
  getPackages(): Package[] {
    return ensureDb().packages;
  },

  getPackageById(id: string): Package | undefined {
    return ensureDb().packages.find((p) => p.id === id);
  },

  updatePackage(id: string, updates: Partial<Package>): Package | undefined {
    const data = ensureDb();
    const idx = data.packages.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;
    data.packages[idx] = { ...data.packages[idx], ...updates };
    pushAudit(data, 'UPDATE_HALL_PACKAGE', `Updated hall package "${data.packages[idx].name}"`);
    saveDb(data);
    return data.packages[idx];
  },

  createPackage(pkg: Omit<Package, 'id'>): Package {
    const data = ensureDb();
    const newPkg: Package = {
      ...pkg,
      isActive: pkg.isActive ?? true,
      id: 'pkg-' + Date.now(),
    };
    data.packages.push(newPkg);
    pushAudit(data, 'CREATE_HALL_PACKAGE', `Created hall package "${newPkg.name}"`);
    saveDb(data);
    return newPkg;
  },

  deletePackage(id: string): boolean {
    const data = ensureDb();
    const idx = data.packages.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    const removed = data.packages.splice(idx, 1)[0];
    pushAudit(data, 'DELETE_HALL_PACKAGE', `Deleted hall package "${removed.name}"`);
    saveDb(data);
    return true;
  },

  /* ---------------- ADDITIONAL HALL SERVICES ---------------- */
  getServices(): AdditionalService[] {
    return ensureDb().services;
  },

  /* ---------------- FACILITIES ---------------- */
  getFacilities(): Facility[] {
    return ensureDb().facilities;
  },

  createFacility(fac: Omit<Facility, 'id'>): Facility {
    const data = ensureDb();
    const newFac: Facility = { ...fac, id: 'fac-' + Date.now() };
    data.facilities.push(newFac);
    pushAudit(data, 'CREATE_FACILITY', `Added facility "${newFac.title}"`);
    saveDb(data);
    return newFac;
  },

  updateFacility(id: string, updates: Partial<Facility>): Facility | undefined {
    const data = ensureDb();
    const idx = data.facilities.findIndex((f) => f.id === id);
    if (idx === -1) return undefined;
    data.facilities[idx] = { ...data.facilities[idx], ...updates };
    pushAudit(data, 'UPDATE_FACILITY', `Updated facility "${data.facilities[idx].title}"`);
    saveDb(data);
    return data.facilities[idx];
  },

  deleteFacility(id: string): boolean {
    const data = ensureDb();
    const idx = data.facilities.findIndex((f) => f.id === id);
    if (idx === -1) return false;
    const removed = data.facilities.splice(idx, 1)[0];
    pushAudit(data, 'DELETE_FACILITY', `Removed facility "${removed.title}"`);
    saveDb(data);
    return true;
  },

  /* ---------------- BOOKINGS ---------------- */
  getBookings(): Booking[] {
    return ensureDb().bookings;
  },

  getBookingById(id: string): Booking | undefined {
    return ensureDb().bookings.find((b) => b.id === id || b.bookingNumber === id);
  },

  checkAvailability(
    hallId: string,
    date: string,
    timeSlot: TimeSlot,
    excludeBookingId?: string
  ): {
    available: boolean;
    conflictingBooking?: Booking;
    message: string;
  } {
    if (!isValidISODate(date)) {
      return { available: false, message: 'Please select a valid event date.' };
    }
    if (isPastISODate(date)) {
      return {
        available: false,
        message: 'Event date cannot be in the past. Please choose today or a future date.',
      };
    }
    const data = ensureDb();
    const conflicts = data.bookings.filter((b) => {
      if (b.hallId !== hallId) return false;
      if (b.eventDate !== date) return false;
      if (b.bookingStatus === 'CANCELLED') return false;
      if (excludeBookingId && b.id === excludeBookingId) return false;

      return slotsConflict(b.timeSlot, timeSlot);
    });

    if (conflicts.length > 0) {
      const conflict = conflicts[0];
      return {
        available: false,
        conflictingBooking: conflict,
        message: `Hall is already reserved on ${date} for ${conflict.timeSlot.replace('_', ' ')} slot (${conflict.eventType}).`,
      };
    }

    return {
      available: true,
      message: `Hall is available on ${date} for ${timeSlot.replace('_', ' ')} slot.`,
    };
  },

  createBooking(
    bookingInput: Omit<Booking, 'id' | 'bookingNumber' | 'createdAt' | 'updatedAt'>
  ): Booking {
    const data = ensureDb();

    const check = this.checkAvailability(
      bookingInput.hallId,
      bookingInput.eventDate,
      bookingInput.timeSlot
    );
    if (!check.available && bookingInput.bookingStatus !== 'BLOCKED') {
      throw new Error(check.message);
    }

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const bookingNumber = `AE-HALL-${new Date().getFullYear()}-${randomNum}`;
    const newBooking: Booking = {
      ...bookingInput,
      id: 'book-' + Date.now(),
      bookingNumber,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    data.bookings.unshift(newBooking);
    pushAudit(
      data,
      'NEW_BOOKING',
      `Created booking ${bookingNumber} for ${newBooking.customerName} (${newBooking.eventDate})`,
      newBooking.customerName
    );
    saveDb(data);
    return newBooking;
  },

  updateBooking(id: string, updates: Partial<Booking>): Booking | undefined {
    const data = ensureDb();
    const idx = data.bookings.findIndex((b) => b.id === id);
    if (idx === -1) return undefined;

    if (updates.eventDate || updates.timeSlot) {
      const hallId = updates.hallId || data.bookings[idx].hallId;
      const date = updates.eventDate || data.bookings[idx].eventDate;
      const slot = updates.timeSlot || data.bookings[idx].timeSlot;
      const check = this.checkAvailability(hallId, date, slot, id);
      if (!check.available) {
        throw new Error(check.message);
      }
    }

    data.bookings[idx] = {
      ...data.bookings[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    pushAudit(
      data,
      'UPDATE_BOOKING',
      `Updated booking ${data.bookings[idx].bookingNumber} (Status: ${data.bookings[idx].bookingStatus})`,
      'Admin/System'
    );

    saveDb(data);
    return data.bookings[idx];
  },

  deleteBooking(id: string): boolean {
    const data = ensureDb();
    const idx = data.bookings.findIndex((b) => b.id === id);
    if (idx === -1) return false;
    const removed = data.bookings.splice(idx, 1)[0];
    pushAudit(data, 'DELETE_BOOKING', `Removed booking ${removed.bookingNumber}`);
    saveDb(data);
    return true;
  },

  /* ---------------- LEGACY ENQUIRIES ---------------- */
  getEnquiries(): Enquiry[] {
    return ensureDb().enquiries;
  },

  createEnquiry(enquiry: Omit<Enquiry, 'id' | 'createdAt' | 'status'>): Enquiry {
    const data = ensureDb();
    const newEnq: Enquiry = {
      ...enquiry,
      id: 'enq-' + Date.now(),
      status: 'NEW',
      createdAt: new Date().toISOString(),
    };
    data.enquiries.unshift(newEnq);
    saveDb(data);
    return newEnq;
  },

  updateEnquiry(id: string, updates: Partial<Enquiry>): Enquiry | undefined {
    const data = ensureDb();
    const idx = data.enquiries.findIndex((e) => e.id === id);
    if (idx === -1) return undefined;
    data.enquiries[idx] = { ...data.enquiries[idx], ...updates };
    saveDb(data);
    return data.enquiries[idx];
  },

  /* ---------------- REVIEWS / TESTIMONIALS ---------------- */
  getReviews(onlyApproved = true): Review[] {
    const data = ensureDb();
    if (onlyApproved) {
      return data.reviews.filter((r) => r.isApproved);
    }
    return data.reviews;
  },

  createReview(review: Omit<Review, 'id' | 'createdAt' | 'isApproved'>): Review {
    const data = ensureDb();
    const newRev: Review = {
      ...review,
      id: 'rev-' + Date.now(),
      isApproved: true,
      createdAt: new Date().toISOString(),
    };
    data.reviews.unshift(newRev);
    saveDb(data);
    return newRev;
  },

  updateReview(id: string, updates: Partial<Review>): Review | undefined {
    const data = ensureDb();
    const idx = data.reviews.findIndex((r) => r.id === id);
    if (idx === -1) return undefined;
    data.reviews[idx] = { ...data.reviews[idx], ...updates };
    pushAudit(data, 'UPDATE_REVIEW', `Updated testimonial from "${data.reviews[idx].customerName}"`);
    saveDb(data);
    return data.reviews[idx];
  },

  approveReview(id: string): boolean {
    const data = ensureDb();
    const rev = data.reviews.find((r) => r.id === id);
    if (!rev) return false;
    rev.isApproved = true;
    saveDb(data);
    return true;
  },

  deleteReview(id: string): boolean {
    const data = ensureDb();
    const idx = data.reviews.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    data.reviews.splice(idx, 1);
    saveDb(data);
    return true;
  },

  /* ---------------- COUPONS ---------------- */
  getCoupons(): Coupon[] {
    return ensureDb().coupons;
  },

  validateCoupon(
    code: string,
    amount: number
  ): { valid: boolean; discountAmount: number; coupon?: Coupon; message: string } {
    const data = ensureDb();
    const coupon = data.coupons.find(
      (c) => c.code.toUpperCase() === code.trim().toUpperCase() && c.active
    );
    if (!coupon) {
      return { valid: false, discountAmount: 0, message: 'Invalid or expired coupon code' };
    }
    if (amount < coupon.minAmount) {
      return {
        valid: false,
        discountAmount: 0,
        message: `Coupon requires minimum booking value of ₹${coupon.minAmount.toLocaleString('en-IN')}`,
      };
    }

    const discount =
      coupon.discountType === 'PERCENT'
        ? Math.round((amount * coupon.value) / 100)
        : coupon.value;

    return {
      valid: true,
      discountAmount: discount,
      coupon,
      message: `Coupon ${coupon.code} applied! Saved ₹${discount.toLocaleString('en-IN')}`,
    };
  },

  /* ---------------- USERS & STAFF ---------------- */
  getUsers(): User[] {
    return ensureDb().users;
  },

  getUserByEmail(email: string): User | undefined {
    return ensureDb().users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  createUser(input: Omit<User, 'id' | 'createdAt'>): User {
    const data = ensureDb();
    if (data.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
      throw new Error('A user with this email already exists');
    }
    const newUser: User = {
      ...input,
      id: 'user-' + Date.now(),
      isActive: input.isActive ?? true,
      createdAt: new Date().toISOString(),
    };
    data.users.push(newUser);
    pushAudit(data, 'CREATE_USER', `Added ${newUser.role} account "${newUser.email}"`);
    saveDb(data);
    return newUser;
  },

  updateUser(id: string, updates: Partial<User>): User | undefined {
    const data = ensureDb();
    const idx = data.users.findIndex((u) => u.id === id);
    if (idx === -1) return undefined;
    data.users[idx] = { ...data.users[idx], ...updates };
    pushAudit(data, 'UPDATE_USER', `Updated account "${data.users[idx].email}"`);
    saveDb(data);
    return data.users[idx];
  },

  deleteUser(id: string): boolean {
    const data = ensureDb();
    if (id === 'user-admin' || id === 'user-admin-legacy') {
      throw new Error('Primary administrator account cannot be deleted');
    }
    const idx = data.users.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    const removed = data.users.splice(idx, 1)[0];
    pushAudit(data, 'DELETE_USER', `Removed user "${removed.email}"`);
    saveDb(data);
    return true;
  },

  getAuditLogs(): AuditLog[] {
    return ensureDb().auditLogs;
  },

  /* ---------------- GALLERY ---------------- */
  getGallery(category?: string, onlyApproved = false): GalleryItem[] {
    const data = ensureDb();
    let list = data.gallery;
    if (onlyApproved) {
      list = list.filter((g) => g.isApproved !== false);
    }
    if (!category || category === 'ALL') {
      return list;
    }
    const normalized = category.toUpperCase();
    return list.filter((g) => g.category.toUpperCase() === normalized);
  },

  getGalleryItem(id: string): GalleryItem | undefined {
    return ensureDb().gallery.find((g) => g.id === id);
  },

  addGalleryItem(item: Omit<GalleryItem, 'id' | 'createdAt'>): GalleryItem {
    const data = ensureDb();
    const newItem: GalleryItem = {
      ...item,
      mediaType: item.mediaType || 'image',
      isApproved: item.isApproved ?? true,
      id: 'g-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    data.gallery.unshift(newItem);
    pushAudit(data, 'ADD_GALLERY_IMAGE', `Added media "${newItem.title}" to ${newItem.category}`);
    saveDb(data);
    return newItem;
  },

  updateGalleryItem(id: string, updates: Partial<GalleryItem>): GalleryItem | null {
    const data = ensureDb();
    const idx = data.gallery.findIndex((g) => g.id === id);
    if (idx === -1) return null;
    data.gallery[idx] = { ...data.gallery[idx], ...updates };
    pushAudit(data, 'UPDATE_GALLERY_IMAGE', `Updated media "${data.gallery[idx].title}"`);
    saveDb(data);
    return data.gallery[idx];
  },

  deleteGalleryItem(id: string): boolean {
    const data = ensureDb();
    const idx = data.gallery.findIndex((g) => g.id === id);
    if (idx === -1) return false;
    const removed = data.gallery.splice(idx, 1)[0];
    pushAudit(data, 'DELETE_GALLERY_IMAGE', `Deleted media "${removed.title}"`);
    saveDb(data);
    return true;
  },

  resetDefaultGallery(): GalleryItem[] {
    const data = ensureDb();
    data.gallery = [...DEFAULT_GALLERY];
    pushAudit(data, 'RESET_GALLERY', 'Reset gallery media to default catalog');
    saveDb(data);
    return data.gallery;
  },

  /* ---------------- EVENT CATEGORIES (DIVISION 2) ---------------- */
  getEventCategories(onlyActive = false): EventCategory[] {
    const cats = [...ensureDb().eventCategories].sort((a, b) => a.displayOrder - b.displayOrder);
    return onlyActive ? cats.filter((c) => c.isActive) : cats;
  },

  getEventCategoryById(id: string): EventCategory | undefined {
    return ensureDb().eventCategories.find((c) => c.id === id || c.slug === id);
  },

  createEventCategory(
    input: Omit<EventCategory, 'id' | 'slug' | 'createdAt' | 'updatedAt'>
  ): EventCategory {
    const data = ensureDb();
    const slug = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const newCat: EventCategory = {
      ...input,
      id: 'ecat-' + Date.now(),
      slug: slug || 'event-' + Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    data.eventCategories.push(newCat);
    pushAudit(data, 'CREATE_EVENT_CATEGORY', `Created event category "${newCat.title}"`);
    saveDb(data);
    return newCat;
  },

  updateEventCategory(id: string, updates: Partial<EventCategory>): EventCategory | undefined {
    const data = ensureDb();
    const idx = data.eventCategories.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;
    data.eventCategories[idx] = {
      ...data.eventCategories[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    pushAudit(
      data,
      'UPDATE_EVENT_CATEGORY',
      `Updated event category "${data.eventCategories[idx].title}"`
    );
    saveDb(data);
    return data.eventCategories[idx];
  },

  deleteEventCategory(id: string): boolean {
    const data = ensureDb();
    const idx = data.eventCategories.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    const removed = data.eventCategories.splice(idx, 1)[0];
    pushAudit(data, 'DELETE_EVENT_CATEGORY', `Deleted event category "${removed.title}"`);
    saveDb(data);
    return true;
  },

  /* ---------------- EVENT SERVICES CATALOGUE ---------------- */
  getEventServices(onlyActive = false): EventServiceItem[] {
    const list = ensureDb().eventServices;
    return onlyActive ? list.filter((s) => s.isActive) : list;
  },

  getEventServiceById(id: string): EventServiceItem | undefined {
    return ensureDb().eventServices.find((s) => s.id === id);
  },

  createEventService(
    input: Omit<EventServiceItem, 'id' | 'createdAt' | 'updatedAt'>
  ): EventServiceItem {
    const data = ensureDb();
    const newSrv: EventServiceItem = {
      ...input,
      id: 'esrv-' + Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    data.eventServices.push(newSrv);
    pushAudit(data, 'CREATE_EVENT_SERVICE', `Created event service "${newSrv.name}"`);
    saveDb(data);
    return newSrv;
  },

  updateEventService(id: string, updates: Partial<EventServiceItem>): EventServiceItem | undefined {
    const data = ensureDb();
    const idx = data.eventServices.findIndex((s) => s.id === id);
    if (idx === -1) return undefined;
    data.eventServices[idx] = {
      ...data.eventServices[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    pushAudit(
      data,
      'UPDATE_EVENT_SERVICE',
      `Updated event service "${data.eventServices[idx].name}"`
    );
    saveDb(data);
    return data.eventServices[idx];
  },

  deleteEventService(id: string): boolean {
    const data = ensureDb();
    const idx = data.eventServices.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    const removed = data.eventServices.splice(idx, 1)[0];
    pushAudit(data, 'DELETE_EVENT_SERVICE', `Deleted event service "${removed.name}"`);
    saveDb(data);
    return true;
  },

  /* ---------------- EVENT PACKAGES ---------------- */
  getEventPackages(onlyActive = false): EventPackage[] {
    const list = ensureDb().eventPackages;
    return onlyActive ? list.filter((p) => p.isActive) : list;
  },

  getEventPackageById(id: string): EventPackage | undefined {
    return ensureDb().eventPackages.find((p) => p.id === id);
  },

  createEventPackage(input: Omit<EventPackage, 'id' | 'createdAt' | 'updatedAt'>): EventPackage {
    const data = ensureDb();
    const newPkg: EventPackage = {
      ...input,
      id: 'epkg-' + Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    data.eventPackages.push(newPkg);
    pushAudit(data, 'CREATE_EVENT_PACKAGE', `Created event package "${newPkg.name}"`);
    saveDb(data);
    return newPkg;
  },

  updateEventPackage(id: string, updates: Partial<EventPackage>): EventPackage | undefined {
    const data = ensureDb();
    const idx = data.eventPackages.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;
    data.eventPackages[idx] = {
      ...data.eventPackages[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    pushAudit(
      data,
      'UPDATE_EVENT_PACKAGE',
      `Updated event package "${data.eventPackages[idx].name}"`
    );
    saveDb(data);
    return data.eventPackages[idx];
  },

  deleteEventPackage(id: string): boolean {
    const data = ensureDb();
    const idx = data.eventPackages.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    const removed = data.eventPackages.splice(idx, 1)[0];
    pushAudit(data, 'DELETE_EVENT_PACKAGE', `Deleted event package "${removed.name}"`);
    saveDb(data);
    return true;
  },

  /* ---------------- EVENT ENQUIRIES ---------------- */
  getEventEnquiries(): EventEnquiry[] {
    return ensureDb().eventEnquiries;
  },

  getEventEnquiryById(id: string): EventEnquiry | undefined {
    return ensureDb().eventEnquiries.find((e) => e.id === id || e.enquiryNumber === id);
  },

  createEventEnquiry(
    input: Omit<EventEnquiry, 'id' | 'enquiryNumber' | 'status' | 'createdAt' | 'updatedAt'>
  ): EventEnquiry {
    const data = ensureDb();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const enquiryNumber = `AE-ENQ-${new Date().getFullYear()}-${randomNum}`;
    const newEnq: EventEnquiry = {
      ...input,
      id: 'eenq-' + Date.now(),
      enquiryNumber,
      status: 'NEW',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    data.eventEnquiries.unshift(newEnq);
    pushAudit(
      data,
      'NEW_EVENT_ENQUIRY',
      `Received ${newEnq.enquiryType} enquiry ${enquiryNumber} from ${newEnq.customerName}`,
      newEnq.customerName
    );
    saveDb(data);
    return newEnq;
  },

  updateEventEnquiry(id: string, updates: Partial<EventEnquiry>): EventEnquiry | undefined {
    const data = ensureDb();
    const idx = data.eventEnquiries.findIndex((e) => e.id === id);
    if (idx === -1) return undefined;
    data.eventEnquiries[idx] = {
      ...data.eventEnquiries[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    pushAudit(
      data,
      'UPDATE_EVENT_ENQUIRY',
      `Updated enquiry ${data.eventEnquiries[idx].enquiryNumber} (Status: ${data.eventEnquiries[idx].status})`
    );
    saveDb(data);
    return data.eventEnquiries[idx];
  },

  deleteEventEnquiry(id: string): boolean {
    const data = ensureDb();
    const idx = data.eventEnquiries.findIndex((e) => e.id === id);
    if (idx === -1) return false;
    const removed = data.eventEnquiries.splice(idx, 1)[0];
    pushAudit(data, 'DELETE_EVENT_ENQUIRY', `Deleted enquiry ${removed.enquiryNumber}`);
    saveDb(data);
    return true;
  },

  /* ---------------- QUOTATIONS ---------------- */
  getQuotations(): Quotation[] {
    return ensureDb().quotations;
  },

  getQuotationById(id: string): Quotation | undefined {
    return ensureDb().quotations.find((q) => q.id === id || q.quotationNumber === id);
  },

  createQuotation(
    input: Omit<Quotation, 'id' | 'quotationNumber' | 'createdAt' | 'updatedAt'>
  ): Quotation {
    const data = ensureDb();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const quotationNumber = `AE-QTN-${new Date().getFullYear()}-${randomNum}`;
    const newQuotation: Quotation = {
      ...input,
      id: 'qtn-' + Date.now(),
      quotationNumber,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    data.quotations.unshift(newQuotation);

    // Link back to enquiry if present
    if (newQuotation.enquiryId) {
      const enqIdx = data.eventEnquiries.findIndex((e) => e.id === newQuotation.enquiryId);
      if (enqIdx !== -1) {
        data.eventEnquiries[enqIdx].quotationId = newQuotation.id;
        if (newQuotation.status === 'SENT') {
          data.eventEnquiries[enqIdx].status = 'QUOTATION_SENT';
        }
        data.eventEnquiries[enqIdx].updatedAt = new Date().toISOString();
      }
    }

    pushAudit(
      data,
      'CREATE_QUOTATION',
      `Created quotation ${quotationNumber} for ${newQuotation.customerName} (₹${newQuotation.finalAmount.toLocaleString('en-IN')})`
    );
    saveDb(data);
    return newQuotation;
  },

  updateQuotation(id: string, updates: Partial<Quotation>): Quotation | undefined {
    const data = ensureDb();
    const idx = data.quotations.findIndex((q) => q.id === id);
    if (idx === -1) return undefined;
    data.quotations[idx] = {
      ...data.quotations[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    // Sync linked enquiry status on quotation status transitions
    const q = data.quotations[idx];
    if (q.enquiryId) {
      const enqIdx = data.eventEnquiries.findIndex((e) => e.id === q.enquiryId);
      if (enqIdx !== -1) {
        if (q.status === 'SENT') data.eventEnquiries[enqIdx].status = 'QUOTATION_SENT';
        if (q.status === 'APPROVED') data.eventEnquiries[enqIdx].status = 'APPROVED';
        if (q.status === 'REJECTED') data.eventEnquiries[enqIdx].status = 'REJECTED';
        if (updates.customerFeedback) {
          data.eventEnquiries[enqIdx].customerResponse = updates.customerFeedback;
        }
        data.eventEnquiries[enqIdx].updatedAt = new Date().toISOString();
      }
    }

    pushAudit(
      data,
      'UPDATE_QUOTATION',
      `Updated quotation ${q.quotationNumber} (Status: ${q.status})`
    );
    saveDb(data);
    return q;
  },

  deleteQuotation(id: string): boolean {
    const data = ensureDb();
    const idx = data.quotations.findIndex((q) => q.id === id);
    if (idx === -1) return false;
    const removed = data.quotations.splice(idx, 1)[0];
    pushAudit(data, 'DELETE_QUOTATION', `Deleted quotation ${removed.quotationNumber}`);
    saveDb(data);
    return true;
  },
};
