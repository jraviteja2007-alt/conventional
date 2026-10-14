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
} from '@/types';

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
}

const DEFAULT_SETTINGS: SiteSettings = {
  name: 'CVR Convention Hall',
  tagline: 'Celebrate Your Grand Moments in Royal Splendor',
  description: 'Premier air-conditioned convention center in Tangutur, Prakasam District. Featuring grand Kalyana Mandapam, spacious dining plaza, 8 AC luxury suites, 125 kVA generator backup, and parking for 120+ cars.',
  location: 'Tangutur, Prakasam District, Andhra Pradesh',
  address: 'Near Indian Petrol Station, Kondepi Road, Tangutur - 523274, Prakasam Dt., Andhra Pradesh',
  landmark: 'Adjacent to Indian Oil Petrol Station on Tangutur-Kondepi Main Road',
  phone: '+91 94402 58592',
  secondaryPhone: '+91 98481 23456',
  email: 'bookings@cvrconventionhall.com',
  whatsapp: '+919440258592',
  googleMapsEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3844.7554900508937!2d80.0276126!3d15.3434375!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4b08c1cf12abbf%3A0x8e03280c4e7a31c4!2sCVR%20Convention%20hall!5e0!3m2!1sen!2sin!4v1713000000000!5m2!1sen!2sin',
  googleMapsLink: 'https://www.google.com/maps/place/CVR+Convention+hall/@15.3434375,80.0276126,17z/data=!3m1!4b1!4m6!3m5!1s0x3a4b08c1cf12abbf:0x8e03280c4e7a31c4!8m2!3d15.3434375!4d80.0301875!16s%2Fg%2F11gh34gqhj',
  justdialUrl: 'https://www.justdial.com/Prakasam/CVR-Convention-Hall-Indian-Petrol-Station-Tangutur/9999P8592-8592-250211143210-D5A4_BZDET',
  advancePercentage: 25,
  gstPercentage: 18,
  bufferHours: 2,
  cancellationNoticeDays: 15,
  refundPercentage: 80,
  primaryColor: '#7A0C22', // Royal deep maroon
  accentColor: '#D4AF37',  // Metallic Imperial Gold
};

const DEFAULT_HALLS: Hall[] = [
  {
    id: 'hall-grand-kalyana',
    slug: 'grand-kalyana-mandapam',
    name: 'Grand Kalyana Mandapam (Royal Hall)',
    tagline: 'Imperial grandeur for auspicious weddings & grand receptions',
    description: 'Our flagship 12,000 sq.ft pillar-free auditorium designed for spectacular South Indian weddings. Equipped with central chilled-water AC, acoustic sound proofing, 45-foot elevated mandapam stage, royal crystal chandeliers, and polished Italian marble flooring.',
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
    description: 'A stylish 4,500 sq.ft air-conditioned banquet hall tailored for medium gatherings, engagements, birthday milestones, half-saree ceremonies, and corporate seminars. Features customizable warm LED lighting, dedicated buffet bay, and integrated AV projector setup.',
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
    description: 'Dedicated 6,000 sq.ft banquet dining facility serving up to 500 seated guests per batch. Features hygienic anti-skid granite flooring, commercial industrial kitchen with separate vegetarian and non-vegetarian cooking bays, automated dishwashing zone, and dedicated beverage counters.',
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
    images: [
      '/images/dining_hall.jpg',
      '/images/exterior_facade.jpg',
    ],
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
    description: 'Essential venue rental with standard lighting, AC cooling, green rooms, sound setup, and generator backup.',
    price: 65000,
    hallId: 'hall-grand-kalyana',
    hallName: 'Grand Kalyana Mandapam (Royal Hall)',
    duration: 'Morning',
    guestCapacity: 500,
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
    description: 'Our most preferred wedding & reception bundle including floral stage decor, welcome arch, dining hall access, and 4 AC rooms.',
    price: 135000,
    hallId: 'hall-grand-kalyana',
    hallName: 'Grand Kalyana Mandapam (Royal Hall)',
    duration: 'Full Day',
    guestCapacity: 900,
    isPopular: true,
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
    description: 'The ultimate royal wedding package covering full 24-hour campus exclusivity, grand LED wall, designer decor, 8 luxury suites, and valet.',
    price: 240000,
    hallId: 'hall-grand-kalyana',
    hallName: 'Grand Kalyana Mandapam (Royal Hall)',
    duration: 'Full Day',
    guestCapacity: 1500,
    includedServices: [
      '24-Hour Exclusive Access to Entire CVR Campus',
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
    description: 'Professional setup for seminars, annual general meetings, corporate retreats, and institutional conventions.',
    price: 48000,
    hallId: 'hall-mini-banquet',
    hallName: 'Sannidhi Mini AC Banquet Hall',
    duration: 'Morning',
    guestCapacity: 300,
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
    description: 'Customized fresh jasmine, rose and marigold floral mandapam setup with gold pillars and entrance gate.',
    iconName: 'Sparkles',
  },
  {
    id: 'srv-led-wall',
    name: '20ft x 10ft P3 HD LED Video Wall',
    category: 'MEDIA',
    price: 18000,
    priceUnit: 'flat',
    description: 'Ultra-bright live LED display for wedding telecast, couple portraits, live camera feed, and video playback.',
    iconName: 'Tv',
  },
  {
    id: 'srv-photo-video',
    name: 'Cinematic Photography & 4K Drone Coverage',
    category: 'MEDIA',
    price: 45000,
    priceUnit: 'flat',
    description: '2 Candid Photographers, 2 Traditional Videographers, 4K Drone camera shots, and edited wedding highlight film.',
    iconName: 'Camera',
  },
  {
    id: 'srv-extra-rooms',
    name: 'Set of 4 Luxury AC Guest Suites (24 hrs)',
    category: 'ROOMS',
    price: 8000,
    priceUnit: 'flat',
    description: 'Fully furnished air-conditioned suites with queen bed, attached modern bath, hot water, and fresh linen.',
    iconName: 'BedDouble',
  },
  {
    id: 'srv-valet-parking',
    name: 'Valet Parking & Traffic Marshals (6 Staff)',
    category: 'SERVICES',
    price: 6000,
    priceUnit: 'flat',
    description: 'Professional uniformed drivers and parking attendants managing seamless vehicular movement and safe parking.',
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
    description: 'Traditional auspicious Nadaswaram troupe for wedding muhurtham and modern DJ console for evening reception.',
    iconName: 'Music',
  },
];

const DEFAULT_FACILITIES: Facility[] = [
  {
    id: 'fac-ac',
    title: 'Central Air Conditioning',
    category: 'Comfort',
    description: 'High-tonnage central chilled-water air-conditioning keeping all 1,500 guests cool even in peak summer.',
    spec: '75 TR Central Chiller Plant',
    icon: 'Snowflake',
    badge: '100% Chilled',
  },
  {
    id: 'fac-generator',
    title: '125 kVA Silent Generator',
    category: 'Power',
    description: 'Automated auto-mains failure (AMF) power backup ensuring seamless lighting and AC with 0-second blackout.',
    spec: '125 kVA Kirloskar Silent Genset',
    icon: 'Zap',
    badge: '0s Switchover',
  },
  {
    id: 'fac-parking',
    title: 'Massive Paved Parking Lot',
    category: 'Logistics',
    description: 'Safe, gated campus parking accommodating 120+ cars and 300+ two-wheelers right off Tangutur highway.',
    spec: '120 Cars + 300 Bikes',
    icon: 'Car',
    badge: 'Free Valet Ready',
  },
  {
    id: 'fac-rooms',
    title: '8 AC Luxury Guest Suites',
    category: 'Hospitality',
    description: 'Ultra-comfortable dressing rooms with full-length Hollywood mirrors, plush seating, and attached western baths.',
    spec: '8 Ensuite AC Rooms',
    icon: 'BedDouble',
    badge: 'Bridal Salons',
  },
  {
    id: 'fac-dining',
    title: '500-Seater Dining Hall',
    category: 'Dining',
    description: 'Separate hygienic dining hall with granite tables, wash stations, and dedicated food service aisles.',
    spec: '500 Seated / Batch',
    icon: 'Utensils',
    badge: 'Stainless Steel',
  },
  {
    id: 'fac-kitchen',
    title: 'Modern Commercial Kitchen',
    category: 'Culinary',
    description: 'Equipped with commercial LPG batteries, steam cauldrons, cold storage, and separate veg/non-veg bays.',
    spec: 'Industrial Capacity',
    icon: 'Flame',
    badge: 'Veg & Non-Veg',
  },
  {
    id: 'fac-stage',
    title: '45-Foot Royal Stage',
    category: 'Stage',
    description: 'Raised platform stage engineered for traditional mandapams, heavy floral structures, and LED walls.',
    spec: '45 ft x 22 ft Elevated',
    icon: 'Crown',
    badge: 'Rigging Ready',
  },
  {
    id: 'fac-security',
    title: '24/7 CCTV & Security',
    category: 'Safety',
    description: 'Comprehensive high-definition CCTV coverage across all gates, halls, dining, and parking with security staff.',
    spec: '32 HD Cameras + Guard Post',
    icon: 'ShieldCheck',
    badge: 'Guarded Campus',
  },
  {
    id: 'fac-access',
    title: 'Wheelchair Accessible',
    category: 'Accessibility',
    description: 'Gentle slope ramps at all main entrance gates and accessible ground-floor restrooms for senior citizens.',
    spec: 'Barrier-Free Design',
    icon: 'Accessibility',
    badge: 'Senior Friendly',
  },
  {
    id: 'fac-wifi',
    title: 'High-Speed Fiber Wi-Fi',
    category: 'Connectivity',
    description: '300 Mbps broadband connectivity across the venue for live YouTube wedding streaming and guest convenience.',
    spec: '300 Mbps Mesh Wi-Fi',
    icon: 'Wifi',
    badge: 'Free Access',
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
    message: 'Looking for whole campus booking for wedding and reception. Please let me know catering options and decorator contact.',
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
    comment: 'CVR Convention Hall exceeded all our expectations! The central AC in the main hall was super chilled despite hot afternoon weather. The stage is enormous, and parking for over 100 cars right near Tangutur Indian Petrol Station made it very convenient for our guests traveling from Ongole and Guntur.',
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
    comment: 'The lighting and chandeliers in the main mandapam look royally opulent in all our 4K video shoots! Bridal suites are very clean, luxury hotel standard with proper vanity mirrors. Management was extremely polite and supportive throughout our 2-day stay.',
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
    comment: 'We booked the Sannidhi Mini Hall and Annapoorna Dining Hall. The kitchen facilities are top notch, stainless steel gas pipelines and steam pots made catering very swift for 400 people. Clean restrooms and broad wheelchair ramps for my grandparents.',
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
    name: 'CVR Hall Administrator',
    email: 'admin@cvrconvention.com',
    phone: '+91 94402 58592',
    role: 'ADMIN',
    passwordHash: 'admin123', // In demo/local system
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'user-customer',
    name: 'Ravi Teja (Customer)',
    email: 'customer@cvrconvention.com',
    phone: '+91 98480 99887',
    role: 'CUSTOMER',
    passwordHash: 'customer123',
    createdAt: '2026-02-01T00:00:00Z',
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'g-1',
    title: 'Grand Royal Wedding Mandapam',
    category: 'MANDAPAM',
    imageUrl: '/images/hero_mandapam.jpg',
    caption: 'Lavishly decorated 45ft elevated floral stage with golden chandeliers and Italian marble hall.',
    createdAt: '2026-10-01T10:00:00Z',
  },
  {
    id: 'g-2',
    title: 'Pillarless 1,500-Capacity Royal Auditorium',
    category: 'MANDAPAM',
    imageUrl: '/images/grand_auditorium.jpg',
    caption: '12,000 sq ft grand auditorium with golden false ceiling lighting and unobstructed guest sightlines.',
    createdAt: '2026-10-01T10:05:00Z',
  },
  {
    id: 'g-3',
    title: 'Traditional Vedic Muhurtham Mandapam',
    category: 'MANDAPAM',
    imageUrl: '/images/mandapam_kalasam.jpg',
    caption: 'Sacred ceremonial altar adorned with golden Kalasams, brass deepam lamps, and fresh yellow marigold garlands.',
    createdAt: '2026-10-01T10:10:00Z',
  },
  {
    id: 'g-4',
    title: 'Designer Floral Reception Stage',
    category: 'STAGE',
    imageUrl: '/images/reception_stage.jpg',
    caption: 'Circular floral arch with pastel roses, fairy lights canopy, and royal couple couch.',
    createdAt: '2026-10-01T10:15:00Z',
  },
  {
    id: 'g-5',
    title: 'Sangeet & Celebration Light Stage',
    category: 'STAGE',
    imageUrl: '/images/sangeet_stage.jpg',
    caption: 'Vibrant celebration stage with illuminated fairy light drapery, floral ring arches, and majestic chandeliers.',
    createdAt: '2026-10-01T10:20:00Z',
  },
  {
    id: 'g-6',
    title: 'Sannidhi Mini Banquet & Engagement Stage',
    category: 'STAGE',
    imageUrl: '/images/mini_hall.jpg',
    caption: 'Cozy 350-capacity air-conditioned banquet hall set up for an intimate engagement ceremony.',
    createdAt: '2026-10-01T10:25:00Z',
  },
  {
    id: 'g-7',
    title: 'Annapoorna Royal Dining Plaza',
    category: 'DINING',
    imageUrl: '/images/dining_hall.jpg',
    caption: '500-seater hygienic banquet dining with granite tables and stainless steel commercial buffet.',
    createdAt: '2026-10-01T10:30:00Z',
  },
  {
    id: 'g-8',
    title: 'Imperial Buffet & Banquet Spread',
    category: 'DINING',
    imageUrl: '/images/dining_buffet.jpg',
    caption: 'Lavish food counters with copper and brass chafing dishes, live counters, and sparkling chandeliers.',
    createdAt: '2026-10-01T10:35:00Z',
  },
  {
    id: 'g-9',
    title: 'Ensuite Luxury Bridal Dressing Salon',
    category: 'SUITES',
    imageUrl: '/images/bridal_suite.jpg',
    caption: 'Hollywood illuminated vanity mirror, teakwood wardrobes, and private air-conditioned suite.',
    createdAt: '2026-10-01T10:40:00Z',
  },
  {
    id: 'g-10',
    title: 'Executive Groom & VIP Rest Suite',
    category: 'SUITES',
    imageUrl: '/images/groom_suite.jpg',
    caption: 'Ultra-luxurious dressing salon with teakwood furniture, full-length illuminated mirror, and velvet armchairs.',
    createdAt: '2026-10-01T10:45:00Z',
  },
  {
    id: 'g-11',
    title: 'Illuminated Campus Facade at Twilight',
    category: 'EXTERIOR',
    imageUrl: '/images/exterior_facade.jpg',
    caption: 'Modern luxury architectural glass exterior with warm lighting and wide paved parking bays.',
    createdAt: '2026-10-01T10:50:00Z',
  },
  {
    id: 'g-12',
    title: 'Imperial Reception Lobby & Chandelier Foyer',
    category: 'EXTERIOR',
    imageUrl: '/images/entrance_lobby.jpg',
    caption: 'Double-height entrance foyer with sparkling chandeliers, polished marble, and welcome desk.',
    createdAt: '2026-10-01T10:55:00Z',
  },
  {
    id: 'g-13',
    title: 'Grand Highway Entrance Portico & Courtyard',
    category: 'EXTERIOR',
    imageUrl: '/images/grand_entrance.jpg',
    caption: 'Illuminated golden welcome arch, landscaped palm tree driveway, and dedicated valet parking bays.',
    createdAt: '2026-10-01T11:00:00Z',
  },
];

// In-memory cache fallback for serverless hosting environments (Vercel, Netlify, AWS Lambda)
let inMemoryDb: DatabaseSchema | null = null;

function getDbFilePath(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY) {
    const tmpDir = path.join('/tmp', 'cvr_data');
    return path.join(tmpDir, 'database.json');
  }
  return DB_FILE;
}

// Helper to ensure database file exists and is accessible
function ensureDb(): DatabaseSchema {
  if (inMemoryDb) {
    return inMemoryDb;
  }

  const targetFile = getDbFilePath();

  // 1. Try reading target file (e.g. /tmp on Vercel or data/database.json locally)
  if (fs.existsSync(targetFile)) {
    try {
      const raw = fs.readFileSync(targetFile, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (!parsed.gallery || !Array.isArray(parsed.gallery) || parsed.gallery.length === 0) {
        parsed.gallery = DEFAULT_GALLERY;
      }
      inMemoryDb = parsed;
      return parsed;
    } catch (err) {
      console.warn('Error reading from targetFile, falling back to seed', err);
    }
  }

  // 2. Read project seed data from data/database.json
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (!parsed.gallery || !Array.isArray(parsed.gallery) || parsed.gallery.length === 0) {
        parsed.gallery = DEFAULT_GALLERY;
      }
      inMemoryDb = parsed;
      // If deployed on serverless, copy to writable /tmp
      if (targetFile !== DB_FILE) {
        try {
          saveDb(parsed);
        } catch {}
      }
      return parsed;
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
    auditLogs: [
      {
        id: 'log-1',
        action: 'SYSTEM_INIT',
        details: 'CVR Convention Hall platform initialized with default hall specs & settings',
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

// Data Access Methods
export const db = {
  getSettings(): SiteSettings {
    const data = ensureDb();
    return data.settings;
  },

  updateSettings(newSettings: Partial<SiteSettings>): SiteSettings {
    const data = ensureDb();
    data.settings = { ...data.settings, ...newSettings };
    data.auditLogs.unshift({
      id: 'log-' + Date.now(),
      action: 'UPDATE_SETTINGS',
      details: 'Updated business settings & contact details',
      user: 'Admin',
      timestamp: new Date().toISOString(),
    });
    saveDb(data);
    return data.settings;
  },

  getHalls(): Hall[] {
    const data = ensureDb();
    return data.halls;
  },

  getHallById(id: string): Hall | undefined {
    const data = ensureDb();
    return data.halls.find(h => h.id === id || h.slug === id);
  },

  updateHall(id: string, updates: Partial<Hall>): Hall | undefined {
    const data = ensureDb();
    const index = data.halls.findIndex(h => h.id === id);
    if (index === -1) return undefined;
    data.halls[index] = { ...data.halls[index], ...updates };
    saveDb(data);
    return data.halls[index];
  },

  getPackages(): Package[] {
    const data = ensureDb();
    return data.packages;
  },

  getPackageById(id: string): Package | undefined {
    const data = ensureDb();
    return data.packages.find(p => p.id === id);
  },

  updatePackage(id: string, updates: Partial<Package>): Package | undefined {
    const data = ensureDb();
    const idx = data.packages.findIndex(p => p.id === id);
    if (idx === -1) return undefined;
    data.packages[idx] = { ...data.packages[idx], ...updates };
    saveDb(data);
    return data.packages[idx];
  },

  createPackage(pkg: Omit<Package, 'id'>): Package {
    const data = ensureDb();
    const newPkg: Package = {
      ...pkg,
      id: 'pkg-' + Date.now(),
    };
    data.packages.push(newPkg);
    saveDb(data);
    return newPkg;
  },

  getServices(): AdditionalService[] {
    const data = ensureDb();
    return data.services;
  },

  getFacilities(): Facility[] {
    const data = ensureDb();
    return data.facilities;
  },

  getBookings(): Booking[] {
    const data = ensureDb();
    return data.bookings;
  },

  getBookingById(id: string): Booking | undefined {
    const data = ensureDb();
    return data.bookings.find(b => b.id === id || b.bookingNumber === id);
  },

  checkAvailability(hallId: string, date: string, timeSlot: TimeSlot, excludeBookingId?: string): {
    available: boolean;
    conflictingBooking?: Booking;
    message: string;
  } {
    const data = ensureDb();
    const conflicts = data.bookings.filter(b => {
      if (b.hallId !== hallId) return false;
      if (b.eventDate !== date) return false;
      if (b.bookingStatus === 'CANCELLED') return false;
      if (excludeBookingId && b.id === excludeBookingId) return false;

      // Slot conflict logic:
      // If either booking is FULL_DAY, it conflicts with any slot on that date.
      if (b.timeSlot === 'FULL_DAY' || timeSlot === 'FULL_DAY') return true;
      // If both are MORNING or both are EVENING, conflict.
      return b.timeSlot === timeSlot;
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

  createBooking(bookingInput: Omit<Booking, 'id' | 'bookingNumber' | 'createdAt' | 'updatedAt'>): Booking {
    const data = ensureDb();
    
    // Safety check double booking
    const check = this.checkAvailability(bookingInput.hallId, bookingInput.eventDate, bookingInput.timeSlot);
    if (!check.available && bookingInput.bookingStatus !== 'BLOCKED') {
      throw new Error(check.message);
    }

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const bookingNumber = `CVR-2026-${randomNum}`;
    const newBooking: Booking = {
      ...bookingInput,
      id: 'book-' + Date.now(),
      bookingNumber,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    data.bookings.unshift(newBooking);
    data.auditLogs.unshift({
      id: 'log-' + Date.now(),
      action: 'NEW_BOOKING',
      details: `Created booking ${bookingNumber} for ${newBooking.customerName} (${newBooking.eventDate})`,
      user: newBooking.customerName,
      timestamp: new Date().toISOString(),
    });
    saveDb(data);
    return newBooking;
  },

  updateBooking(id: string, updates: Partial<Booking>): Booking | undefined {
    const data = ensureDb();
    const idx = data.bookings.findIndex(b => b.id === id);
    if (idx === -1) return undefined;

    // If changing date or slot, verify availability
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

    data.auditLogs.unshift({
      id: 'log-' + Date.now(),
      action: 'UPDATE_BOOKING',
      details: `Updated booking ${data.bookings[idx].bookingNumber} (Status: ${data.bookings[idx].bookingStatus})`,
      user: 'Admin/System',
      timestamp: new Date().toISOString(),
    });

    saveDb(data);
    return data.bookings[idx];
  },

  deleteBooking(id: string): boolean {
    const data = ensureDb();
    const idx = data.bookings.findIndex(b => b.id === id);
    if (idx === -1) return false;
    const removed = data.bookings.splice(idx, 1)[0];
    data.auditLogs.unshift({
      id: 'log-' + Date.now(),
      action: 'DELETE_BOOKING',
      details: `Removed booking ${removed.bookingNumber}`,
      user: 'Admin',
      timestamp: new Date().toISOString(),
    });
    saveDb(data);
    return true;
  },

  getEnquiries(): Enquiry[] {
    const data = ensureDb();
    return data.enquiries;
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
    const idx = data.enquiries.findIndex(e => e.id === id);
    if (idx === -1) return undefined;
    data.enquiries[idx] = { ...data.enquiries[idx], ...updates };
    saveDb(data);
    return data.enquiries[idx];
  },

  getReviews(onlyApproved = true): Review[] {
    const data = ensureDb();
    if (onlyApproved) {
      return data.reviews.filter(r => r.isApproved);
    }
    return data.reviews;
  },

  createReview(review: Omit<Review, 'id' | 'createdAt' | 'isApproved'>): Review {
    const data = ensureDb();
    const newRev: Review = {
      ...review,
      id: 'rev-' + Date.now(),
      isApproved: true, // Auto-approve in demo
      createdAt: new Date().toISOString(),
    };
    data.reviews.unshift(newRev);
    saveDb(data);
    return newRev;
  },

  approveReview(id: string): boolean {
    const data = ensureDb();
    const rev = data.reviews.find(r => r.id === id);
    if (!rev) return false;
    rev.isApproved = true;
    saveDb(data);
    return true;
  },

  deleteReview(id: string): boolean {
    const data = ensureDb();
    const idx = data.reviews.findIndex(r => r.id === id);
    if (idx === -1) return false;
    data.reviews.splice(idx, 1);
    saveDb(data);
    return true;
  },

  getCoupons(): Coupon[] {
    const data = ensureDb();
    return data.coupons;
  },

  validateCoupon(code: string, amount: number): { valid: boolean; discountAmount: number; coupon?: Coupon; message: string } {
    const data = ensureDb();
    const coupon = data.coupons.find(c => c.code.toUpperCase() === code.trim().toUpperCase() && c.active);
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

    let discount = 0;
    if (coupon.discountType === 'PERCENT') {
      discount = Math.round((amount * coupon.value) / 100);
    } else {
      discount = coupon.value;
    }

    return {
      valid: true,
      discountAmount: discount,
      coupon,
      message: `Coupon ${coupon.code} applied! Saved ₹${discount.toLocaleString('en-IN')}`,
    };
  },

  getUsers(): User[] {
    const data = ensureDb();
    return data.users;
  },

  getUserByEmail(email: string): User | undefined {
    const data = ensureDb();
    return data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },

  getAuditLogs(): AuditLog[] {
    const data = ensureDb();
    return data.auditLogs;
  },

  getGallery(category?: string): GalleryItem[] {
    const data = ensureDb();
    if (!category || category === 'ALL') {
      return data.gallery;
    }
    return data.gallery.filter(
      (g) => g.category.toUpperCase() === category.toUpperCase()
    );
  },

  getGalleryItem(id: string): GalleryItem | undefined {
    const data = ensureDb();
    return data.gallery.find((g) => g.id === id);
  },

  addGalleryItem(item: Omit<GalleryItem, 'id' | 'createdAt'>): GalleryItem {
    const data = ensureDb();
    const newItem: GalleryItem = {
      ...item,
      id: 'g-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    data.gallery.unshift(newItem);
    data.auditLogs.unshift({
      id: 'log-' + Date.now(),
      action: 'ADD_GALLERY_IMAGE',
      details: `Added new photo "${newItem.title}" to category ${newItem.category}`,
      user: 'Admin',
      timestamp: new Date().toISOString(),
    });
    saveDb(data);
    return newItem;
  },

  updateGalleryItem(id: string, updates: Partial<GalleryItem>): GalleryItem | null {
    const data = ensureDb();
    const idx = data.gallery.findIndex((g) => g.id === id);
    if (idx === -1) return null;
    data.gallery[idx] = { ...data.gallery[idx], ...updates };
    data.auditLogs.unshift({
      id: 'log-' + Date.now(),
      action: 'UPDATE_GALLERY_IMAGE',
      details: `Updated photo "${data.gallery[idx].title}"`,
      user: 'Admin',
      timestamp: new Date().toISOString(),
    });
    saveDb(data);
    return data.gallery[idx];
  },

  deleteGalleryItem(id: string): boolean {
    const data = ensureDb();
    const idx = data.gallery.findIndex((g) => g.id === id);
    if (idx === -1) return false;
    const removed = data.gallery.splice(idx, 1)[0];
    data.auditLogs.unshift({
      id: 'log-' + Date.now(),
      action: 'DELETE_GALLERY_IMAGE',
      details: `Deleted photo "${removed.title}"`,
      user: 'Admin',
      timestamp: new Date().toISOString(),
    });
    saveDb(data);
    return true;
  },

  resetDefaultGallery(): GalleryItem[] {
    const data = ensureDb();
    data.gallery = [...DEFAULT_GALLERY];
    data.auditLogs.unshift({
      id: 'log-' + Date.now(),
      action: 'RESET_GALLERY',
      details: 'Reset gallery photos to default seed catalog',
      user: 'Admin',
      timestamp: new Date().toISOString(),
    });
    saveDb(data);
    return data.gallery;
  },
};

