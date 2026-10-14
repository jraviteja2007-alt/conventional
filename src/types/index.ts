export type UserRole = 'ADMIN' | 'MANAGER' | 'STAFF' | 'CUSTOMER';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  passwordHash?: string;
  createdAt: string;
}

export interface Hall {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  capacitySeated: number;
  capacityFloating: number;
  diningCapacity: number;
  dimensions: string;
  areaSqFt: number;
  heightFt: number;
  basePriceMorning: number;
  basePriceEvening: number;
  basePriceFullDay: number;
  weekendSurchargePercent: number;
  images: string[];
  features: string[];
  layouts: ('Mandapam' | 'Banquet' | 'Theatre' | 'Classroom' | 'U-Shape' | 'Dining')[];
  parkingCapacityCars: number;
  parkingCapacityBikes: number;
  roomsIncluded: number;
  isPopular?: boolean;
}

export interface Package {
  id: string;
  name: string;
  badge?: string;
  description: string;
  price: number;
  hallId: string;
  hallName: string;
  duration: 'Morning' | 'Evening' | 'Full Day';
  guestCapacity: number;
  includedServices: string[];
  isPopular?: boolean;
}

export interface AdditionalService {
  id: string;
  name: string;
  category: 'DECOR' | 'CATERING' | 'MEDIA' | 'ROOMS' | 'AUDIO' | 'SERVICES';
  price: number;
  priceUnit: 'flat' | 'per_guest' | 'per_day';
  description: string;
  iconName: string;
}

export type TimeSlot = 'MORNING' | 'EVENING' | 'FULL_DAY';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'BLOCKED';
export type PaymentStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'REFUNDED';

export interface Booking {
  id: string;
  bookingNumber: string;
  hallId: string;
  hallName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress?: string;
  customerNotes?: string;
  eventType: string;
  eventDate: string; // YYYY-MM-DD
  timeSlot: TimeSlot;
  guestCount: number;
  packageId?: string;
  packageName?: string;
  selectedServices: {
    id: string;
    name: string;
    price: number;
  }[];
  pricing: {
    hallBasePrice: number;
    packagePrice: number;
    servicesTotal: number;
    subtotal: number;
    discountAmount: number;
    discountCode?: string;
    taxableAmount: number;
    gstPercent: number;
    gstAmount: number;
    grandTotal: number;
    advanceRequired: number;
    advancePaid: number;
    balanceRemaining: number;
  };
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  transactionId?: string;
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  eventType: string;
  tentativeDate?: string;
  guestCount?: number;
  message: string;
  status: 'NEW' | 'CONTACTED' | 'FOLLOW_UP' | 'CONVERTED' | 'CLOSED';
  notes?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  eventType: string;
  eventDate: string;
  comment: string;
  location?: string;
  isApproved: boolean;
  createdAt: string;
}

export interface Facility {
  id: string;
  title: string;
  category: string;
  description: string;
  spec: string;
  icon: string;
  badge?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'ALL' | 'MANDAPAM' | 'STAGE' | 'DINING' | 'SUITES' | 'EXTERIOR' | string;
  imageUrl: string;
  caption: string;
  createdAt?: string;
}

export interface Coupon {
  code: string;
  discountType: 'PERCENT' | 'FIXED';
  value: number;
  minAmount: number;
  validTill: string;
  active: boolean;
}

export interface SiteSettings {
  name: string;
  tagline: string;
  description: string;
  location: string;
  address: string;
  landmark: string;
  phone: string;
  secondaryPhone: string;
  email: string;
  whatsapp: string;
  googleMapsEmbed: string;
  googleMapsLink: string;
  justdialUrl: string;
  advancePercentage: number;
  gstPercentage: number;
  bufferHours: number;
  cancellationNoticeDays: number;
  refundPercentage: number;
  primaryColor: string;
  accentColor: string;
}
