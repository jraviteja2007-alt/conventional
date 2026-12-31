import mongoose, { Schema, Model } from 'mongoose';
import type {
  AdditionalService,
  Booking,
  Coupon,
  Enquiry,
  EventCategory,
  EventEnquiry,
  EventPackage,
  EventServiceItem,
  Facility,
  GalleryItem,
  Hall,
  Package,
  Quotation,
  Review,
  SiteSettings,
  User,
} from '@/types';

export interface AuditLogDoc {
  id: string;
  action: string;
  details: string;
  user: string;
  timestamp: string;
}

export interface SiteSettingsDoc extends SiteSettings {
  key: string;
}

export interface BookingSlotLockDoc {
  hallId: string;
  eventDate: string;
  slotKey: 'MORNING' | 'EVENING';
  bookingId: string;
}

const SiteSettingsSchema = new Schema<SiteSettingsDoc>(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    name: { type: String, required: true },
    brandPositioning: { type: String },
    monogram: { type: String },
    logoUrl: { type: String },
    tagline: { type: String, required: true },
    heroHeadline: { type: String },
    heroDescription: { type: String },
    description: { type: String, required: true },
    location: { type: String, required: true },
    address: { type: String, required: true },
    landmark: { type: String, required: true },
    phone: { type: String, required: true },
    secondaryPhone: { type: String, required: true },
    email: { type: String, required: true },
    whatsapp: { type: String, required: true },
    googleMapsEmbed: { type: String, required: true },
    googleMapsLink: { type: String, required: true },
    justdialUrl: { type: String, required: true },
    advancePercentage: { type: Number, required: true, min: 1, max: 100 },
    gstPercentage: { type: Number, required: true, min: 0, max: 100 },
    bufferHours: { type: Number, required: true, min: 0 },
    cancellationNoticeDays: { type: Number, required: true, min: 0 },
    refundPercentage: { type: Number, required: true, min: 0, max: 100 },
    primaryColor: { type: String, required: true },
    accentColor: { type: String, required: true },
    aboutContent: {
      intro: { type: String },
      story: { type: String },
      servicesOverview: { type: String },
      approach: { type: String },
      whyChooseUs: [{ type: String }],
      mission: { type: String },
      vision: { type: String },
    },
    divisionsContent: {
      hallTitle: { type: String },
      hallSubtitle: { type: String },
      hallDescription: { type: String },
      hallHighlights: [{ type: String }],
      eventTitle: { type: String },
      eventSubtitle: { type: String },
      eventDescription: { type: String },
      eventHighlights: [{ type: String }],
    },
    socialLinks: {
      instagram: { type: String },
      facebook: { type: String },
      youtube: { type: String },
      twitter: { type: String },
    },
  },
  { versionKey: false, collection: 'settings' }
);

const HallSchema = new Schema<Hall>(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    tagline: { type: String, required: true },
    description: { type: String, required: true },
    capacitySeated: { type: Number, required: true, min: 1 },
    capacityFloating: { type: Number, required: true, min: 1 },
    diningCapacity: { type: Number, required: true, min: 0 },
    dimensions: { type: String, required: true },
    areaSqFt: { type: Number, required: true, min: 1 },
    heightFt: { type: Number, required: true, min: 1 },
    basePriceMorning: { type: Number, required: true, min: 0 },
    basePriceEvening: { type: Number, required: true, min: 0 },
    basePriceFullDay: { type: Number, required: true, min: 0 },
    weekendSurchargePercent: { type: Number, required: true, min: 0 },
    images: [{ type: String }],
    features: [{ type: String }],
    layouts: [{ type: String }],
    parkingCapacityCars: { type: Number, required: true, min: 0 },
    parkingCapacityBikes: { type: Number, required: true, min: 0 },
    roomsIncluded: { type: Number, required: true, min: 0 },
    isPopular: { type: Boolean, default: false },
  },
  { versionKey: false, collection: 'halls' }
);

const PackageSchema = new Schema<Package>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    badge: { type: String },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    hallId: { type: String, required: true, index: true },
    hallName: { type: String, required: true },
    duration: { type: String, enum: ['Morning', 'Evening', 'Full Day'], required: true },
    guestCapacity: { type: Number, required: true, min: 1 },
    includedServices: [{ type: String }],
    isPopular: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { versionKey: false, collection: 'packages' }
);

const AdditionalServiceSchema = new Schema<AdditionalService>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ['DECOR', 'CATERING', 'MEDIA', 'ROOMS', 'AUDIO', 'SERVICES'],
      required: true,
      index: true,
    },
    price: { type: Number, required: true, min: 0 },
    priceUnit: { type: String, enum: ['flat', 'per_guest', 'per_day'], required: true },
    description: { type: String, required: true },
    iconName: { type: String, required: true },
  },
  { versionKey: false, collection: 'services' }
);

const FacilitySchema = new Schema<Facility>(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, required: true, index: true },
    description: { type: String, required: true },
    spec: { type: String, required: true },
    icon: { type: String, required: true },
    badge: { type: String },
  },
  { versionKey: false, collection: 'facilities' }
);

const BookingSchema = new Schema<Booking>(
  {
    id: { type: String, required: true, unique: true },
    bookingNumber: { type: String, required: true, unique: true },
    hallId: { type: String, required: true },
    hallName: { type: String, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, default: '', index: true },
    customerPhone: { type: String, required: true, index: true },
    customerAddress: { type: String },
    customerNotes: { type: String },
    eventType: { type: String, required: true },
    eventDate: { type: String, required: true },
    timeSlot: { type: String, enum: ['MORNING', 'EVENING', 'FULL_DAY'], required: true },
    guestCount: { type: Number, required: true, min: 1 },
    packageId: { type: String },
    packageName: { type: String },
    selectedServices: [
      {
        _id: false,
        id: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
      },
    ],
    pricing: {
      hallBasePrice: { type: Number, required: true },
      packagePrice: { type: Number, required: true },
      servicesTotal: { type: Number, required: true },
      subtotal: { type: Number, required: true },
      discountAmount: { type: Number, required: true },
      discountCode: { type: String },
      taxableAmount: { type: Number, required: true },
      gstPercent: { type: Number, required: true },
      gstAmount: { type: Number, required: true },
      grandTotal: { type: Number, required: true },
      advanceRequired: { type: Number, required: true },
      advancePaid: { type: Number, required: true },
      balanceRemaining: { type: Number, required: true },
    },
    bookingStatus: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'BLOCKED'],
      required: true,
      default: 'PENDING',
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PARTIAL', 'PAID', 'REFUNDED'],
      required: true,
      default: 'PENDING',
    },
    paymentMethod: { type: String },
    transactionId: { type: String },
    internalNotes: { type: String },
    createdAt: { type: String, required: true, index: true },
    updatedAt: { type: String, required: true },
  },
  { versionKey: false, collection: 'bookings' }
);
BookingSchema.index({ hallId: 1, eventDate: 1, timeSlot: 1, bookingStatus: 1 });

const BookingSlotLockSchema = new Schema<BookingSlotLockDoc>(
  {
    hallId: { type: String, required: true },
    eventDate: { type: String, required: true },
    slotKey: { type: String, enum: ['MORNING', 'EVENING'], required: true },
    bookingId: { type: String, required: true, index: true },
  },
  { versionKey: false, collection: 'booking_slot_locks' }
);
BookingSlotLockSchema.index({ hallId: 1, eventDate: 1, slotKey: 1 }, { unique: true });

const EnquirySchema = new Schema<Enquiry>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, default: '' },
    phone: { type: String, required: true },
    eventType: { type: String, required: true },
    tentativeDate: { type: String },
    guestCount: { type: Number },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['NEW', 'CONTACTED', 'FOLLOW_UP', 'CONVERTED', 'CLOSED'],
      required: true,
      default: 'NEW',
      index: true,
    },
    notes: { type: String },
    createdAt: { type: String, required: true, index: true },
  },
  { versionKey: false, collection: 'enquiries' }
);

const ReviewSchema = new Schema<Review>(
  {
    id: { type: String, required: true, unique: true },
    customerName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    eventType: { type: String, required: true },
    eventDate: { type: String, required: true },
    comment: { type: String, required: true },
    location: { type: String },
    isApproved: { type: Boolean, required: true, default: true, index: true },
    createdAt: { type: String, required: true, index: true },
  },
  { versionKey: false, collection: 'reviews' }
);

const CouponSchema = new Schema<Coupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    discountType: { type: String, enum: ['PERCENT', 'FIXED'], required: true },
    value: { type: Number, required: true, min: 0 },
    minAmount: { type: Number, required: true, min: 0 },
    validTill: { type: String, required: true },
    active: { type: Boolean, required: true, default: true, index: true },
  },
  { versionKey: false, collection: 'coupons' }
);

const UserSchema = new Schema<User>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    role: { type: String, enum: ['ADMIN', 'MANAGER', 'STAFF', 'CUSTOMER'], required: true },
    passwordHash: { type: String },
    isActive: { type: Boolean, default: true },
    createdAt: { type: String, required: true },
  },
  { versionKey: false, collection: 'users' }
);

const AuditLogSchema = new Schema<AuditLogDoc>(
  {
    id: { type: String, required: true, unique: true },
    action: { type: String, required: true, index: true },
    details: { type: String, required: true },
    user: { type: String, required: true },
    timestamp: { type: String, required: true, index: true },
  },
  { versionKey: false, collection: 'auditLogs' }
);

const GalleryItemSchema = new Schema<GalleryItem>(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, required: true, index: true },
    imageUrl: { type: String, required: true },
    videoUrl: { type: String },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    caption: { type: String, default: '' },
    isApproved: { type: Boolean, default: true, index: true },
    createdAt: { type: String, index: true },
  },
  { versionKey: false, collection: 'gallery' }
);

const EventCategorySchema = new Schema<EventCategory>(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    coverImage: { type: String, required: true },
    galleryImages: [{ type: String }],
    availableServiceIds: [{ type: String }],
    startingPrice: { type: Number },
    isActive: { type: Boolean, required: true, default: true, index: true },
    displayOrder: { type: Number, required: true, default: 1, index: true },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  { versionKey: false, collection: 'eventCategories' }
);

const EventServiceSchema = new Schema<EventServiceItem>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    categoryLabel: { type: String, required: true },
    description: { type: String, required: true },
    iconName: { type: String, required: true },
    estimatedRateNote: { type: String },
    isActive: { type: Boolean, required: true, default: true, index: true },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  { versionKey: false, collection: 'eventServices' }
);

const EventPackageSchema = new Schema<EventPackage>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    eventCategoryId: { type: String, required: true, index: true },
    eventCategoryName: { type: String, required: true },
    badge: { type: String },
    description: { type: String, required: true },
    includedServices: [{ type: String }],
    optionalAddons: [{ type: String }],
    pricingType: { type: String, enum: ['FIXED', 'CUSTOM_QUOTE'], required: true },
    price: { type: Number },
    images: [{ type: String }],
    isActive: { type: Boolean, required: true, default: true, index: true },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  { versionKey: false, collection: 'eventPackages' }
);

const EventEnquirySchema = new Schema<EventEnquiry>(
  {
    id: { type: String, required: true, unique: true },
    enquiryNumber: { type: String, required: true, unique: true },
    enquiryType: {
      type: String,
      enum: ['EVENT_MANAGEMENT', 'COMPLETE_SOLUTION', 'HALL_ONLY'],
      required: true,
    },
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true, index: true },
    customerEmail: { type: String, default: '', index: true },
    eventCategory: { type: String, required: true },
    preferredDate: { type: String },
    guestCount: { type: Number },
    preferredLocation: { type: String },
    hallId: { type: String },
    hallName: { type: String },
    timeSlot: { type: String, enum: ['MORNING', 'EVENING', 'FULL_DAY'] },
    requiredServiceIds: [{ type: String }],
    requiredServiceNames: [{ type: String }],
    packageId: { type: String },
    packageName: { type: String },
    estimatedBudget: { type: String },
    additionalRequirements: { type: String, default: '' },
    status: {
      type: String,
      enum: ['NEW', 'CONTACTED', 'DISCUSSION', 'QUOTATION_SENT', 'APPROVED', 'REJECTED', 'COMPLETED'],
      required: true,
      default: 'NEW',
      index: true,
    },
    internalNotes: { type: String },
    customerResponse: { type: String },
    quotationId: { type: String },
    createdAt: { type: String, required: true, index: true },
    updatedAt: { type: String, required: true },
  },
  { versionKey: false, collection: 'eventEnquiries' }
);

const QuotationSchema = new Schema<Quotation>(
  {
    id: { type: String, required: true, unique: true },
    quotationNumber: { type: String, required: true, unique: true },
    enquiryId: { type: String, index: true },
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true, index: true },
    customerEmail: { type: String, default: '', index: true },
    eventCategory: { type: String, required: true },
    eventDate: { type: String },
    guestCount: { type: Number },
    location: { type: String },
    hallId: { type: String },
    hallName: { type: String },
    lineItems: [
      {
        _id: false,
        id: { type: String, required: true },
        title: { type: String, required: true },
        category: { type: String, required: true },
        quantity: { type: Number, required: true },
        unitPrice: { type: Number, required: true },
        total: { type: Number, required: true },
        notes: { type: String },
      },
    ],
    additionalCharges: [
      {
        _id: false,
        id: { type: String, required: true },
        label: { type: String, required: true },
        amount: { type: Number, required: true },
      },
    ],
    discountAmount: { type: Number, required: true, default: 0 },
    discountNote: { type: String },
    taxPercent: { type: Number, required: true, default: 18 },
    taxAmount: { type: Number, required: true, default: 0 },
    subtotal: { type: Number, required: true, default: 0 },
    finalAmount: { type: Number, required: true, default: 0 },
    termsAndConditions: { type: String, required: true },
    validTill: { type: String, required: true },
    status: {
      type: String,
      enum: ['DRAFT', 'SENT', 'APPROVED', 'REJECTED', 'EXPIRED'],
      required: true,
      default: 'DRAFT',
      index: true,
    },
    customerFeedback: { type: String },
    notes: { type: String },
    createdAt: { type: String, required: true, index: true },
    updatedAt: { type: String, required: true },
  },
  { versionKey: false, collection: 'quotations' }
);

function getModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
}

export const SiteSettingsModel = getModel<SiteSettingsDoc>('SiteSettings', SiteSettingsSchema);
export const HallModel = getModel<Hall>('Hall', HallSchema);
export const PackageModel = getModel<Package>('Package', PackageSchema);
export const AdditionalServiceModel = getModel<AdditionalService>('AdditionalService', AdditionalServiceSchema);
export const FacilityModel = getModel<Facility>('Facility', FacilitySchema);
export const BookingModel = getModel<Booking>('Booking', BookingSchema);
export const BookingSlotLockModel = getModel<BookingSlotLockDoc>('BookingSlotLock', BookingSlotLockSchema);
export const EnquiryModel = getModel<Enquiry>('Enquiry', EnquirySchema);
export const ReviewModel = getModel<Review>('Review', ReviewSchema);
export const CouponModel = getModel<Coupon>('Coupon', CouponSchema);
export const UserModel = getModel<User>('User', UserSchema);
export const AuditLogModel = getModel<AuditLogDoc>('AuditLog', AuditLogSchema);
export const GalleryItemModel = getModel<GalleryItem>('GalleryItem', GalleryItemSchema);
export const EventCategoryModel = getModel<EventCategory>('EventCategory', EventCategorySchema);
export const EventServiceModel = getModel<EventServiceItem>('EventService', EventServiceSchema);
export const EventPackageModel = getModel<EventPackage>('EventPackage', EventPackageSchema);
export const EventEnquiryModel = getModel<EventEnquiry>('EventEnquiry', EventEnquirySchema);
export const QuotationModel = getModel<Quotation>('Quotation', QuotationSchema);
