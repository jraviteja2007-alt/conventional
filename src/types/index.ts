export type UserRole = 'ADMIN' | 'MANAGER' | 'STAFF' | 'CUSTOMER';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  passwordHash?: string;
  isActive?: boolean;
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
  isActive?: boolean;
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
  category: string;
  imageUrl: string;
  videoUrl?: string;
  mediaType?: 'image' | 'video';
  caption: string;
  isApproved?: boolean;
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

export interface AboutContent {
  intro: string;
  story: string;
  servicesOverview: string;
  approach: string;
  whyChooseUs: string[];
  mission: string;
  vision: string;
}

export interface DivisionsContent {
  hallTitle: string;
  hallSubtitle: string;
  hallDescription: string;
  hallHighlights: string[];
  eventTitle: string;
  eventSubtitle: string;
  eventDescription: string;
  eventHighlights: string[];
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  youtube?: string;
  twitter?: string;
}

export interface SiteSettings {
  name: string;
  brandPositioning?: string;
  monogram?: string;
  logoUrl?: string;
  tagline: string;
  heroHeadline?: string;
  heroDescription?: string;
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
  aboutContent?: AboutContent;
  divisionsContent?: DivisionsContent;
  socialLinks?: SocialLinks;
}

/* ============================================================
   AKHEEL EVENTS — EVENT PLANNING & MANAGEMENT DIVISION TYPES
   ============================================================ */

export interface EventCategory {
  id: string;
  slug: string;
  title: string;
  description: string;
  coverImage: string;
  galleryImages: string[];
  availableServiceIds: string[];
  startingPrice?: number;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface EventServiceItem {
  id: string;
  name: string;
  categoryLabel: string;
  description: string;
  iconName: string;
  estimatedRateNote?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventPackage {
  id: string;
  name: string;
  eventCategoryId: string;
  eventCategoryName: string;
  badge?: string;
  description: string;
  includedServices: string[];
  optionalAddons: string[];
  pricingType: 'FIXED' | 'CUSTOM_QUOTE';
  price?: number;
  images: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type EventEnquiryType = 'EVENT_MANAGEMENT' | 'COMPLETE_SOLUTION' | 'HALL_ONLY';

export type EventEnquiryStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'DISCUSSION'
  | 'QUOTATION_SENT'
  | 'APPROVED'
  | 'REJECTED'
  | 'COMPLETED';

export interface EventEnquiry {
  id: string;
  enquiryNumber: string;
  enquiryType: EventEnquiryType;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  eventCategory: string;
  preferredDate?: string;
  guestCount?: number;
  preferredLocation?: string;
  hallId?: string;
  hallName?: string;
  timeSlot?: TimeSlot;
  requiredServiceIds: string[];
  requiredServiceNames: string[];
  packageId?: string;
  packageName?: string;
  estimatedBudget?: string;
  additionalRequirements: string;
  status: EventEnquiryStatus;
  internalNotes?: string;
  customerResponse?: string;
  quotationId?: string;
  createdAt: string;
  updatedAt: string;
}

export type QuotationStatus = 'DRAFT' | 'SENT' | 'APPROVED' | 'REJECTED' | 'EXPIRED';

export interface QuotationLineItem {
  id: string;
  title: string;
  category: string;
  quantity: number;
  unitPrice: number;
  total: number;
  notes?: string;
}

export interface QuotationCharge {
  id: string;
  label: string;
  amount: number;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  enquiryId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  eventCategory: string;
  eventDate?: string;
  guestCount?: number;
  location?: string;
  hallId?: string;
  hallName?: string;
  lineItems: QuotationLineItem[];
  additionalCharges: QuotationCharge[];
  discountAmount: number;
  discountNote?: string;
  taxPercent: number;
  taxAmount: number;
  subtotal: number;
  finalAmount: number;
  termsAndConditions: string;
  validTill: string;
  status: QuotationStatus;
  customerFeedback?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
