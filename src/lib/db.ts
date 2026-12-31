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
import { connectMongo } from './mongodb';
import {
  SiteSettingsModel,
  HallModel,
  PackageModel,
  AdditionalServiceModel,
  FacilityModel,
  BookingModel,
  BookingSlotLockModel,
  EnquiryModel,
  ReviewModel,
  CouponModel,
  UserModel,
  AuditLogModel,
  GalleryItemModel,
  EventCategoryModel,
  EventServiceModel,
  EventPackageModel,
  EventEnquiryModel,
  QuotationModel,
} from './models';
import {
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_DIVISIONS_CONTENT,
  DEFAULT_SETTINGS,
  DEFAULT_HALLS,
  DEFAULT_PACKAGES,
  DEFAULT_SERVICES,
  DEFAULT_FACILITIES,
  DEFAULT_EVENT_SERVICES,
  DEFAULT_EVENT_CATEGORIES,
  DEFAULT_EVENT_PACKAGES,
  DEFAULT_EVENT_ENQUIRIES,
  DEFAULT_QUOTATIONS,
  DEFAULT_BOOKINGS,
  DEFAULT_ENQUIRIES,
  DEFAULT_REVIEWS,
  DEFAULT_COUPONS,
  DEFAULT_USERS,
  DEFAULT_GALLERY,
} from './seed-data';
import { isPastISODate, isValidISODate } from '@/lib/booking-rules';

export { DEFAULT_GALLERY };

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

function stripMongoIds<T>(value: unknown): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripMongoIds(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === '_id' || k === '__v') continue;
      out[k] = stripMongoIds(v);
    }
    return out as T;
  }
  return value as T;
}

function cleanSettings(doc: unknown): SiteSettings {
  if (!doc || typeof doc !== 'object') return DEFAULT_SETTINGS;
  const cleaned = stripMongoIds<SiteSettings & { key?: string }>(doc);
  delete cleaned.key;
  return {
    ...DEFAULT_SETTINGS,
    ...cleaned,
    aboutContent: {
      ...DEFAULT_ABOUT_CONTENT,
      ...(cleaned.aboutContent || {}),
    },
    divisionsContent: {
      ...DEFAULT_DIVISIONS_CONTENT,
      ...(cleaned.divisionsContent || {}),
    },
    socialLinks: {
      ...DEFAULT_SETTINGS.socialLinks,
      ...(cleaned.socialLinks || {}),
    },
  };
}

function slotKeysFor(slot: TimeSlot): ('MORNING' | 'EVENING')[] {
  return slot === 'FULL_DAY' ? ['MORNING', 'EVENING'] : [slot];
}

function isDuplicateKeyError(err: unknown): boolean {
  return Boolean(err && typeof err === 'object' && 'code' in err && (err as { code?: number }).code === 11000);
}

let seedInitPromise: Promise<void> | null = null;

async function ensureReady(): Promise<void> {
  await connectMongo();
  if (!seedInitPromise) {
    seedInitPromise = (async () => {
      const [
        settingsCount,
        hallsCount,
        packagesCount,
        servicesCount,
        facilitiesCount,
        usersCount,
        couponsCount,
        galleryCount,
        eventCatCount,
        eventSrvCount,
        eventPkgCount,
      ] = await Promise.all([
        SiteSettingsModel.countDocuments({ key: 'default' }),
        HallModel.estimatedDocumentCount(),
        PackageModel.estimatedDocumentCount(),
        AdditionalServiceModel.estimatedDocumentCount(),
        FacilityModel.estimatedDocumentCount(),
        UserModel.estimatedDocumentCount(),
        CouponModel.estimatedDocumentCount(),
        GalleryItemModel.estimatedDocumentCount(),
        EventCategoryModel.estimatedDocumentCount(),
        EventServiceModel.estimatedDocumentCount(),
        EventPackageModel.estimatedDocumentCount(),
      ]);

      const ops: Promise<unknown>[] = [];

      if (settingsCount === 0) {
        ops.push(SiteSettingsModel.create({ key: 'default', ...DEFAULT_SETTINGS }));
      }
      if (hallsCount === 0 && DEFAULT_HALLS.length > 0) {
        ops.push(HallModel.insertMany(DEFAULT_HALLS));
      }
      if (packagesCount === 0 && DEFAULT_PACKAGES.length > 0) {
        ops.push(PackageModel.insertMany(DEFAULT_PACKAGES));
      }
      if (servicesCount === 0 && DEFAULT_SERVICES.length > 0) {
        ops.push(AdditionalServiceModel.insertMany(DEFAULT_SERVICES));
      }
      if (facilitiesCount === 0 && DEFAULT_FACILITIES.length > 0) {
        ops.push(FacilityModel.insertMany(DEFAULT_FACILITIES));
      }
      if (usersCount === 0 && DEFAULT_USERS.length > 0) {
        ops.push(UserModel.insertMany(DEFAULT_USERS));
      }
      if (couponsCount === 0 && DEFAULT_COUPONS.length > 0) {
        ops.push(CouponModel.insertMany(DEFAULT_COUPONS));
      }
      if (galleryCount === 0 && DEFAULT_GALLERY.length > 0) {
        ops.push(GalleryItemModel.insertMany(DEFAULT_GALLERY));
      }
      if (eventCatCount === 0 && DEFAULT_EVENT_CATEGORIES.length > 0) {
        ops.push(EventCategoryModel.insertMany(DEFAULT_EVENT_CATEGORIES));
      }
      if (eventSrvCount === 0 && DEFAULT_EVENT_SERVICES.length > 0) {
        ops.push(EventServiceModel.insertMany(DEFAULT_EVENT_SERVICES));
      }
      if (eventPkgCount === 0 && DEFAULT_EVENT_PACKAGES.length > 0) {
        ops.push(EventPackageModel.insertMany(DEFAULT_EVENT_PACKAGES));
      }

      const [bookingsCount, enquiriesCount, reviewsCount, eventEnqCount, quotationsCount, logsCount] =
        await Promise.all([
          BookingModel.estimatedDocumentCount(),
          EnquiryModel.estimatedDocumentCount(),
          ReviewModel.estimatedDocumentCount(),
          EventEnquiryModel.estimatedDocumentCount(),
          QuotationModel.estimatedDocumentCount(),
          AuditLogModel.estimatedDocumentCount(),
        ]);

      if (bookingsCount === 0 && DEFAULT_BOOKINGS.length > 0) {
        ops.push(
          (async () => {
            await BookingModel.insertMany(DEFAULT_BOOKINGS);
            const locks = DEFAULT_BOOKINGS.filter((b) => b.bookingStatus !== 'CANCELLED').flatMap((b) =>
              slotKeysFor(b.timeSlot).map((slotKey) => ({
                hallId: b.hallId,
                eventDate: b.eventDate,
                slotKey,
                bookingId: b.id,
              }))
            );
            if (locks.length > 0) {
              await BookingSlotLockModel.insertMany(locks, { ordered: false }).catch(() => {});
            }
          })()
        );
      }
      if (enquiriesCount === 0 && DEFAULT_ENQUIRIES.length > 0) {
        ops.push(EnquiryModel.insertMany(DEFAULT_ENQUIRIES));
      }
      if (reviewsCount === 0 && DEFAULT_REVIEWS.length > 0) {
        ops.push(ReviewModel.insertMany(DEFAULT_REVIEWS));
      }
      if (eventEnqCount === 0 && DEFAULT_EVENT_ENQUIRIES.length > 0) {
        ops.push(EventEnquiryModel.insertMany(DEFAULT_EVENT_ENQUIRIES));
      }
      if (quotationsCount === 0 && DEFAULT_QUOTATIONS.length > 0) {
        ops.push(QuotationModel.insertMany(DEFAULT_QUOTATIONS));
      }
      if (logsCount === 0) {
        ops.push(
          AuditLogModel.create({
            id: 'log-1',
            action: 'SYSTEM_INIT',
            details: 'AKHEEL EVENTS platform initialized on MongoDB Atlas',
            user: 'System',
            timestamp: new Date().toISOString(),
          })
        );
      }

      if (ops.length > 0) {
        await Promise.all(ops);
      }
    })().catch((err) => {
      seedInitPromise = null;
      throw err;
    });
  }
  await seedInitPromise;
}

async function pushAudit(action: string, details: string, user = 'Admin'): Promise<void> {
  try {
    await AuditLogModel.create({
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      action,
      details,
      user,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('Audit log write warning:', err);
  }
}

async function acquireSlotLocks(
  hallId: string,
  eventDate: string,
  timeSlot: TimeSlot,
  bookingId: string
): Promise<void> {
  const keys = slotKeysFor(timeSlot);
  const insertedKeys: ('MORNING' | 'EVENING')[] = [];
  try {
    for (const slotKey of keys) {
      await BookingSlotLockModel.create({ hallId, eventDate, slotKey, bookingId });
      insertedKeys.push(slotKey);
    }
  } catch (err) {
    if (insertedKeys.length > 0) {
      await BookingSlotLockModel.deleteMany({
        hallId,
        eventDate,
        bookingId,
        slotKey: { $in: insertedKeys },
      }).catch(() => {});
    }
    if (isDuplicateKeyError(err)) {
      throw new Error(
        `Hall is already reserved on ${eventDate} for ${timeSlot.replace('_', ' ')} slot.`
      );
    }
    throw err;
  }
}

export const db = {
  /* ---------------- SETTINGS ---------------- */
  async getSettings(): Promise<SiteSettings> {
    await ensureReady();
    const doc = await SiteSettingsModel.findOne({ key: 'default' }).lean();
    return cleanSettings(doc);
  },

  async updateSettings(newSettings: Partial<SiteSettings>): Promise<SiteSettings> {
    await ensureReady();
    const current = await this.getSettings();
    const merged: SiteSettings = {
      ...current,
      ...newSettings,
      aboutContent: newSettings.aboutContent
        ? { ...(current.aboutContent || DEFAULT_ABOUT_CONTENT), ...newSettings.aboutContent }
        : current.aboutContent,
      divisionsContent: newSettings.divisionsContent
        ? {
            ...(current.divisionsContent || DEFAULT_DIVISIONS_CONTENT),
            ...newSettings.divisionsContent,
          }
        : current.divisionsContent,
      socialLinks: newSettings.socialLinks
        ? { ...(current.socialLinks || {}), ...newSettings.socialLinks }
        : current.socialLinks,
    };

    const updated = await SiteSettingsModel.findOneAndUpdate(
      { key: 'default' },
      { $set: { key: 'default', ...merged } },
      { upsert: true, new: true }
    ).lean();

    await pushAudit('UPDATE_SETTINGS', 'Updated business branding, content & configuration');
    return cleanSettings(updated);
  },

  /* ---------------- HALLS ---------------- */
  async getHalls(): Promise<Hall[]> {
    await ensureReady();
    const docs = await HallModel.find({}).lean();
    return stripMongoIds<Hall[]>(docs);
  },

  async getHallById(id: string): Promise<Hall | undefined> {
    await ensureReady();
    const doc = await HallModel.findOne({ $or: [{ id }, { slug: id }] }).lean();
    return doc ? stripMongoIds<Hall>(doc) : undefined;
  },

  async updateHall(id: string, updates: Partial<Hall>): Promise<Hall | undefined> {
    await ensureReady();
    const doc = await HallModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
    if (!doc) return undefined;
    const hall = stripMongoIds<Hall>(doc);
    await pushAudit('UPDATE_HALL', `Updated hall "${hall.name}"`);
    return hall;
  },

  /* ---------------- HALL PACKAGES ---------------- */
  async getPackages(): Promise<Package[]> {
    await ensureReady();
    const docs = await PackageModel.find({}).lean();
    return stripMongoIds<Package[]>(docs);
  },

  async getPackageById(id: string): Promise<Package | undefined> {
    await ensureReady();
    const doc = await PackageModel.findOne({ id }).lean();
    return doc ? stripMongoIds<Package>(doc) : undefined;
  },

  async updatePackage(id: string, updates: Partial<Package>): Promise<Package | undefined> {
    await ensureReady();
    const doc = await PackageModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
    if (!doc) return undefined;
    const pkg = stripMongoIds<Package>(doc);
    await pushAudit('UPDATE_HALL_PACKAGE', `Updated hall package "${pkg.name}"`);
    return pkg;
  },

  async createPackage(pkg: Omit<Package, 'id'>): Promise<Package> {
    await ensureReady();
    const newPkg: Package = {
      ...pkg,
      isActive: pkg.isActive ?? true,
      id: `pkg-${Date.now()}`,
    };
    const created = await PackageModel.create(newPkg);
    await pushAudit('CREATE_HALL_PACKAGE', `Created hall package "${newPkg.name}"`);
    return stripMongoIds<Package>(created.toObject());
  },

  async deletePackage(id: string): Promise<boolean> {
    await ensureReady();
    const removed = await PackageModel.findOneAndDelete({ id }).lean();
    if (!removed) return false;
    await pushAudit('DELETE_HALL_PACKAGE', `Deleted hall package "${removed.name}"`);
    return true;
  },

  /* ---------------- ADDITIONAL HALL SERVICES ---------------- */
  async getServices(): Promise<AdditionalService[]> {
    await ensureReady();
    const docs = await AdditionalServiceModel.find({}).lean();
    return stripMongoIds<AdditionalService[]>(docs);
  },

  /* ---------------- FACILITIES ---------------- */
  async getFacilities(): Promise<Facility[]> {
    await ensureReady();
    const docs = await FacilityModel.find({}).lean();
    return stripMongoIds<Facility[]>(docs);
  },

  async createFacility(fac: Omit<Facility, 'id'>): Promise<Facility> {
    await ensureReady();
    const newFac: Facility = { ...fac, id: `fac-${Date.now()}` };
    const created = await FacilityModel.create(newFac);
    await pushAudit('CREATE_FACILITY', `Added facility "${newFac.title}"`);
    return stripMongoIds<Facility>(created.toObject());
  },

  async updateFacility(id: string, updates: Partial<Facility>): Promise<Facility | undefined> {
    await ensureReady();
    const doc = await FacilityModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
    if (!doc) return undefined;
    const fac = stripMongoIds<Facility>(doc);
    await pushAudit('UPDATE_FACILITY', `Updated facility "${fac.title}"`);
    return fac;
  },

  async deleteFacility(id: string): Promise<boolean> {
    await ensureReady();
    const removed = await FacilityModel.findOneAndDelete({ id }).lean();
    if (!removed) return false;
    await pushAudit('DELETE_FACILITY', `Removed facility "${removed.title}"`);
    return true;
  },

  /* ---------------- BOOKINGS ---------------- */
  async getBookings(): Promise<Booking[]> {
    await ensureReady();
    const docs = await BookingModel.find({}).sort({ createdAt: -1 }).lean();
    return stripMongoIds<Booking[]>(docs);
  },

  async getBookingById(id: string): Promise<Booking | undefined> {
    await ensureReady();
    const doc = await BookingModel.findOne({ $or: [{ id }, { bookingNumber: id }] }).lean();
    return doc ? stripMongoIds<Booking>(doc) : undefined;
  },

  async checkAvailability(
    hallId: string,
    date: string,
    timeSlot: TimeSlot,
    excludeBookingId?: string
  ): Promise<{
    available: boolean;
    conflictingBooking?: Booking;
    message: string;
  }> {
    if (!isValidISODate(date)) {
      return { available: false, message: 'Please select a valid event date.' };
    }
    if (isPastISODate(date)) {
      return {
        available: false,
        message: 'Event date cannot be in the past. Please choose today or a future date.',
      };
    }

    await ensureReady();
    const slotQuery =
      timeSlot === 'FULL_DAY'
        ? { $in: ['MORNING', 'EVENING', 'FULL_DAY'] }
        : { $in: [timeSlot, 'FULL_DAY'] };

    const filter: Record<string, unknown> = {
      hallId,
      eventDate: date,
      bookingStatus: { $ne: 'CANCELLED' },
      timeSlot: slotQuery,
    };
    if (excludeBookingId) {
      filter.id = { $ne: excludeBookingId };
    }

    const conflict = await BookingModel.findOne(filter).lean();
    if (conflict) {
      const cleaned = stripMongoIds<Booking>(conflict);
      return {
        available: false,
        conflictingBooking: cleaned,
        message: `Hall is already reserved on ${date} for ${cleaned.timeSlot.replace('_', ' ')} slot (${cleaned.eventType}).`,
      };
    }

    return {
      available: true,
      message: `Hall is available on ${date} for ${timeSlot.replace('_', ' ')} slot.`,
    };
  },

  async createBooking(
    bookingInput: Omit<Booking, 'id' | 'bookingNumber' | 'createdAt' | 'updatedAt'>
  ): Promise<Booking> {
    await ensureReady();

    const check = await this.checkAvailability(
      bookingInput.hallId,
      bookingInput.eventDate,
      bookingInput.timeSlot
    );
    if (!check.available && bookingInput.bookingStatus !== 'BLOCKED') {
      throw new Error(check.message);
    }

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const bookingNumber = `AE-HALL-${new Date().getFullYear()}-${randomNum}`;
    const now = new Date().toISOString();
    const newBooking: Booking = {
      ...bookingInput,
      id: `book-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      bookingNumber,
      createdAt: now,
      updatedAt: now,
    };

    const needsLock = newBooking.bookingStatus !== 'CANCELLED';
    if (needsLock) {
      await acquireSlotLocks(
        newBooking.hallId,
        newBooking.eventDate,
        newBooking.timeSlot,
        newBooking.id
      );
    }

    try {
      const created = await BookingModel.create(newBooking);
      await pushAudit(
        'NEW_BOOKING',
        `Created booking ${bookingNumber} for ${newBooking.customerName} (${newBooking.eventDate})`,
        newBooking.customerName
      );
      return stripMongoIds<Booking>(created.toObject());
    } catch (err) {
      if (needsLock) {
        await BookingSlotLockModel.deleteMany({ bookingId: newBooking.id }).catch(() => {});
      }
      throw err;
    }
  },

  async updateBooking(id: string, updates: Partial<Booking>): Promise<Booking | undefined> {
    await ensureReady();
    const existingDoc = await BookingModel.findOne({ id }).lean();
    if (!existingDoc) return undefined;
    const existing = stripMongoIds<Booking>(existingDoc);

    const nextHallId = updates.hallId || existing.hallId;
    const nextDate = updates.eventDate || existing.eventDate;
    const nextSlot = updates.timeSlot || existing.timeSlot;
    const nextStatus = updates.bookingStatus || existing.bookingStatus;

    const slotOrStatusChanged =
      nextHallId !== existing.hallId ||
      nextDate !== existing.eventDate ||
      nextSlot !== existing.timeSlot ||
      nextStatus !== existing.bookingStatus;

    if (slotOrStatusChanged && nextStatus !== 'CANCELLED') {
      const check = await this.checkAvailability(nextHallId, nextDate, nextSlot, id);
      if (!check.available) {
        throw new Error(check.message);
      }

      await BookingSlotLockModel.deleteMany({ bookingId: id });
      try {
        await acquireSlotLocks(nextHallId, nextDate, nextSlot, id);
      } catch (err) {
        if (existing.bookingStatus !== 'CANCELLED') {
          await acquireSlotLocks(existing.hallId, existing.eventDate, existing.timeSlot, id).catch(
            () => {}
          );
        }
        throw err;
      }
    } else if (nextStatus === 'CANCELLED') {
      await BookingSlotLockModel.deleteMany({ bookingId: id });
    }

    const doc = await BookingModel.findOneAndUpdate(
      { id },
      { $set: { ...updates, updatedAt: new Date().toISOString() } },
      { new: true }
    ).lean();
    if (!doc) return undefined;

    const updated = stripMongoIds<Booking>(doc);
    await pushAudit(
      'UPDATE_BOOKING',
      `Updated booking ${updated.bookingNumber} (Status: ${updated.bookingStatus})`,
      'Admin/System'
    );
    return updated;
  },

  async deleteBooking(id: string): Promise<boolean> {
    await ensureReady();
    const removed = await BookingModel.findOneAndDelete({ id }).lean();
    if (!removed) return false;
    await BookingSlotLockModel.deleteMany({ bookingId: id });
    await pushAudit('DELETE_BOOKING', `Removed booking ${removed.bookingNumber}`);
    return true;
  },

  /* ---------------- LEGACY ENQUIRIES ---------------- */
  async getEnquiries(): Promise<Enquiry[]> {
    await ensureReady();
    const docs = await EnquiryModel.find({}).sort({ createdAt: -1 }).lean();
    return stripMongoIds<Enquiry[]>(docs);
  },

  async createEnquiry(enquiry: Omit<Enquiry, 'id' | 'createdAt' | 'status'>): Promise<Enquiry> {
    await ensureReady();
    const newEnq: Enquiry = {
      ...enquiry,
      id: `enq-${Date.now()}`,
      status: 'NEW',
      createdAt: new Date().toISOString(),
    };
    const created = await EnquiryModel.create(newEnq);
    return stripMongoIds<Enquiry>(created.toObject());
  },

  async updateEnquiry(id: string, updates: Partial<Enquiry>): Promise<Enquiry | undefined> {
    await ensureReady();
    const doc = await EnquiryModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
    return doc ? stripMongoIds<Enquiry>(doc) : undefined;
  },

  /* ---------------- REVIEWS / TESTIMONIALS ---------------- */
  async getReviews(onlyApproved = true): Promise<Review[]> {
    await ensureReady();
    const filter = onlyApproved ? { isApproved: true } : {};
    const docs = await ReviewModel.find(filter).sort({ createdAt: -1 }).lean();
    return stripMongoIds<Review[]>(docs);
  },

  async createReview(review: Omit<Review, 'id' | 'createdAt' | 'isApproved'>): Promise<Review> {
    await ensureReady();
    const newRev: Review = {
      ...review,
      id: `rev-${Date.now()}`,
      isApproved: true,
      createdAt: new Date().toISOString(),
    };
    const created = await ReviewModel.create(newRev);
    return stripMongoIds<Review>(created.toObject());
  },

  async updateReview(id: string, updates: Partial<Review>): Promise<Review | undefined> {
    await ensureReady();
    const doc = await ReviewModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
    if (!doc) return undefined;
    const rev = stripMongoIds<Review>(doc);
    await pushAudit('UPDATE_REVIEW', `Updated testimonial from "${rev.customerName}"`);
    return rev;
  },

  async approveReview(id: string): Promise<boolean> {
    await ensureReady();
    const doc = await ReviewModel.findOneAndUpdate(
      { id },
      { $set: { isApproved: true } },
      { new: true }
    ).lean();
    return Boolean(doc);
  },

  async deleteReview(id: string): Promise<boolean> {
    await ensureReady();
    const removed = await ReviewModel.findOneAndDelete({ id }).lean();
    return Boolean(removed);
  },

  /* ---------------- COUPONS ---------------- */
  async getCoupons(): Promise<Coupon[]> {
    await ensureReady();
    const docs = await CouponModel.find({}).lean();
    return stripMongoIds<Coupon[]>(docs);
  },

  async validateCoupon(
    code: string,
    amount: number
  ): Promise<{ valid: boolean; discountAmount: number; coupon?: Coupon; message: string }> {
    await ensureReady();
    const normalizedCode = code.trim().toUpperCase();
    const doc = await CouponModel.findOne({ code: normalizedCode, active: true }).lean();
    if (!doc) {
      return { valid: false, discountAmount: 0, message: 'Invalid or expired coupon code' };
    }
    const coupon = stripMongoIds<Coupon>(doc);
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
  async getUsers(): Promise<User[]> {
    await ensureReady();
    const docs = await UserModel.find({}).lean();
    return stripMongoIds<User[]>(docs);
  },

  async getUserByEmail(email: string): Promise<User | undefined> {
    await ensureReady();
    const doc = await UserModel.findOne({ email: email.trim().toLowerCase() }).lean();
    return doc ? stripMongoIds<User>(doc) : undefined;
  },

  async createUser(input: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    await ensureReady();
    const existing = await UserModel.findOne({ email: input.email.trim().toLowerCase() }).lean();
    if (existing) {
      throw new Error('A user with this email already exists');
    }
    const newUser: User = {
      ...input,
      email: input.email.trim().toLowerCase(),
      id: `user-${Date.now()}`,
      isActive: input.isActive ?? true,
      createdAt: new Date().toISOString(),
    };
    const created = await UserModel.create(newUser);
    await pushAudit('CREATE_USER', `Added ${newUser.role} account "${newUser.email}"`);
    return stripMongoIds<User>(created.toObject());
  },

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    await ensureReady();
    const sanitized = { ...updates };
    if (sanitized.email) {
      sanitized.email = sanitized.email.trim().toLowerCase();
    }
    const doc = await UserModel.findOneAndUpdate({ id }, { $set: sanitized }, { new: true }).lean();
    if (!doc) return undefined;
    const user = stripMongoIds<User>(doc);
    await pushAudit('UPDATE_USER', `Updated account "${user.email}"`);
    return user;
  },

  async deleteUser(id: string): Promise<boolean> {
    await ensureReady();
    if (id === 'user-admin' || id === 'user-admin-legacy') {
      throw new Error('Primary administrator account cannot be deleted');
    }
    const removed = await UserModel.findOneAndDelete({ id }).lean();
    if (!removed) return false;
    await pushAudit('DELETE_USER', `Removed user "${removed.email}"`);
    return true;
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    await ensureReady();
    const docs = await AuditLogModel.find({}).sort({ timestamp: -1 }).limit(200).lean();
    return stripMongoIds<AuditLog[]>(docs);
  },

  /* ---------------- GALLERY ---------------- */
  async getGallery(category?: string, onlyApproved = false): Promise<GalleryItem[]> {
    await ensureReady();
    const filter: Record<string, unknown> = {};
    if (onlyApproved) {
      filter.isApproved = { $ne: false };
    }
    const docs = await GalleryItemModel.find(filter).sort({ createdAt: -1 }).lean();
    const list = stripMongoIds<GalleryItem[]>(docs);
    if (!category || category === 'ALL') {
      return list;
    }
    const normalized = category.toUpperCase();
    return list.filter((g) => g.category.toUpperCase() === normalized);
  },

  async getGalleryItem(id: string): Promise<GalleryItem | undefined> {
    await ensureReady();
    const doc = await GalleryItemModel.findOne({ id }).lean();
    return doc ? stripMongoIds<GalleryItem>(doc) : undefined;
  },

  async addGalleryItem(item: Omit<GalleryItem, 'id' | 'createdAt'>): Promise<GalleryItem> {
    await ensureReady();
    const newItem: GalleryItem = {
      ...item,
      mediaType: item.mediaType || 'image',
      isApproved: item.isApproved ?? true,
      id: `g-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const created = await GalleryItemModel.create(newItem);
    await pushAudit('ADD_GALLERY_IMAGE', `Added media "${newItem.title}" to ${newItem.category}`);
    return stripMongoIds<GalleryItem>(created.toObject());
  },

  async updateGalleryItem(id: string, updates: Partial<GalleryItem>): Promise<GalleryItem | null> {
    await ensureReady();
    const doc = await GalleryItemModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
    if (!doc) return null;
    const item = stripMongoIds<GalleryItem>(doc);
    await pushAudit('UPDATE_GALLERY_IMAGE', `Updated media "${item.title}"`);
    return item;
  },

  async deleteGalleryItem(id: string): Promise<boolean> {
    await ensureReady();
    const removed = await GalleryItemModel.findOneAndDelete({ id }).lean();
    if (!removed) return false;
    await pushAudit('DELETE_GALLERY_IMAGE', `Deleted media "${removed.title}"`);
    return true;
  },

  async resetDefaultGallery(): Promise<GalleryItem[]> {
    await ensureReady();
    await GalleryItemModel.deleteMany({});
    await GalleryItemModel.insertMany(DEFAULT_GALLERY);
    await pushAudit('RESET_GALLERY', 'Reset gallery media to default catalog');
    return this.getGallery();
  },

  /* ---------------- EVENT CATEGORIES (DIVISION 2) ---------------- */
  async getEventCategories(onlyActive = false): Promise<EventCategory[]> {
    await ensureReady();
    const filter = onlyActive ? { isActive: true } : {};
    const docs = await EventCategoryModel.find(filter).sort({ displayOrder: 1 }).lean();
    return stripMongoIds<EventCategory[]>(docs);
  },

  async getEventCategoryById(id: string): Promise<EventCategory | undefined> {
    await ensureReady();
    const doc = await EventCategoryModel.findOne({ $or: [{ id }, { slug: id }] }).lean();
    return doc ? stripMongoIds<EventCategory>(doc) : undefined;
  },

  async createEventCategory(
    input: Omit<EventCategory, 'id' | 'slug' | 'createdAt' | 'updatedAt'>
  ): Promise<EventCategory> {
    await ensureReady();
    const baseSlug = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const now = new Date().toISOString();
    const slugExists = await EventCategoryModel.findOne({ slug: baseSlug }).lean();
    const newCat: EventCategory = {
      ...input,
      id: `ecat-${Date.now()}`,
      slug: slugExists || !baseSlug ? `${baseSlug || 'event'}-${Date.now()}` : baseSlug,
      createdAt: now,
      updatedAt: now,
    };
    const created = await EventCategoryModel.create(newCat);
    await pushAudit('CREATE_EVENT_CATEGORY', `Created event category "${newCat.title}"`);
    return stripMongoIds<EventCategory>(created.toObject());
  },

  async updateEventCategory(
    id: string,
    updates: Partial<EventCategory>
  ): Promise<EventCategory | undefined> {
    await ensureReady();
    const doc = await EventCategoryModel.findOneAndUpdate(
      { id },
      { $set: { ...updates, updatedAt: new Date().toISOString() } },
      { new: true }
    ).lean();
    if (!doc) return undefined;
    const cat = stripMongoIds<EventCategory>(doc);
    await pushAudit('UPDATE_EVENT_CATEGORY', `Updated event category "${cat.title}"`);
    return cat;
  },

  async deleteEventCategory(id: string): Promise<boolean> {
    await ensureReady();
    const removed = await EventCategoryModel.findOneAndDelete({ id }).lean();
    if (!removed) return false;
    await pushAudit('DELETE_EVENT_CATEGORY', `Deleted event category "${removed.title}"`);
    return true;
  },

  /* ---------------- EVENT SERVICES CATALOGUE ---------------- */
  async getEventServices(onlyActive = false): Promise<EventServiceItem[]> {
    await ensureReady();
    const filter = onlyActive ? { isActive: true } : {};
    const docs = await EventServiceModel.find(filter).lean();
    return stripMongoIds<EventServiceItem[]>(docs);
  },

  async getEventServiceById(id: string): Promise<EventServiceItem | undefined> {
    await ensureReady();
    const doc = await EventServiceModel.findOne({ id }).lean();
    return doc ? stripMongoIds<EventServiceItem>(doc) : undefined;
  },

  async createEventService(
    input: Omit<EventServiceItem, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<EventServiceItem> {
    await ensureReady();
    const now = new Date().toISOString();
    const newSrv: EventServiceItem = {
      ...input,
      id: `esrv-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    const created = await EventServiceModel.create(newSrv);
    await pushAudit('CREATE_EVENT_SERVICE', `Created event service "${newSrv.name}"`);
    return stripMongoIds<EventServiceItem>(created.toObject());
  },

  async updateEventService(
    id: string,
    updates: Partial<EventServiceItem>
  ): Promise<EventServiceItem | undefined> {
    await ensureReady();
    const doc = await EventServiceModel.findOneAndUpdate(
      { id },
      { $set: { ...updates, updatedAt: new Date().toISOString() } },
      { new: true }
    ).lean();
    if (!doc) return undefined;
    const srv = stripMongoIds<EventServiceItem>(doc);
    await pushAudit('UPDATE_EVENT_SERVICE', `Updated event service "${srv.name}"`);
    return srv;
  },

  async deleteEventService(id: string): Promise<boolean> {
    await ensureReady();
    const removed = await EventServiceModel.findOneAndDelete({ id }).lean();
    if (!removed) return false;
    await pushAudit('DELETE_EVENT_SERVICE', `Deleted event service "${removed.name}"`);
    return true;
  },

  /* ---------------- EVENT PACKAGES ---------------- */
  async getEventPackages(onlyActive = false): Promise<EventPackage[]> {
    await ensureReady();
    const filter = onlyActive ? { isActive: true } : {};
    const docs = await EventPackageModel.find(filter).lean();
    return stripMongoIds<EventPackage[]>(docs);
  },

  async getEventPackageById(id: string): Promise<EventPackage | undefined> {
    await ensureReady();
    const doc = await EventPackageModel.findOne({ id }).lean();
    return doc ? stripMongoIds<EventPackage>(doc) : undefined;
  },

  async createEventPackage(
    input: Omit<EventPackage, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<EventPackage> {
    await ensureReady();
    const now = new Date().toISOString();
    const newPkg: EventPackage = {
      ...input,
      id: `epkg-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    const created = await EventPackageModel.create(newPkg);
    await pushAudit('CREATE_EVENT_PACKAGE', `Created event package "${newPkg.name}"`);
    return stripMongoIds<EventPackage>(created.toObject());
  },

  async updateEventPackage(
    id: string,
    updates: Partial<EventPackage>
  ): Promise<EventPackage | undefined> {
    await ensureReady();
    const doc = await EventPackageModel.findOneAndUpdate(
      { id },
      { $set: { ...updates, updatedAt: new Date().toISOString() } },
      { new: true }
    ).lean();
    if (!doc) return undefined;
    const pkg = stripMongoIds<EventPackage>(doc);
    await pushAudit('UPDATE_EVENT_PACKAGE', `Updated event package "${pkg.name}"`);
    return pkg;
  },

  async deleteEventPackage(id: string): Promise<boolean> {
    await ensureReady();
    const removed = await EventPackageModel.findOneAndDelete({ id }).lean();
    if (!removed) return false;
    await pushAudit('DELETE_EVENT_PACKAGE', `Deleted event package "${removed.name}"`);
    return true;
  },

  /* ---------------- EVENT ENQUIRIES ---------------- */
  async getEventEnquiries(): Promise<EventEnquiry[]> {
    await ensureReady();
    const docs = await EventEnquiryModel.find({}).sort({ createdAt: -1 }).lean();
    return stripMongoIds<EventEnquiry[]>(docs);
  },

  async getEventEnquiryById(id: string): Promise<EventEnquiry | undefined> {
    await ensureReady();
    const doc = await EventEnquiryModel.findOne({ $or: [{ id }, { enquiryNumber: id }] }).lean();
    return doc ? stripMongoIds<EventEnquiry>(doc) : undefined;
  },

  async createEventEnquiry(
    input: Omit<EventEnquiry, 'id' | 'enquiryNumber' | 'status' | 'createdAt' | 'updatedAt'>
  ): Promise<EventEnquiry> {
    await ensureReady();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const enquiryNumber = `AE-ENQ-${new Date().getFullYear()}-${randomNum}`;
    const now = new Date().toISOString();
    const newEnq: EventEnquiry = {
      ...input,
      id: `eenq-${Date.now()}`,
      enquiryNumber,
      status: 'NEW',
      createdAt: now,
      updatedAt: now,
    };
    const created = await EventEnquiryModel.create(newEnq);
    await pushAudit(
      'NEW_EVENT_ENQUIRY',
      `Received ${newEnq.enquiryType} enquiry ${enquiryNumber} from ${newEnq.customerName}`,
      newEnq.customerName
    );
    return stripMongoIds<EventEnquiry>(created.toObject());
  },

  async updateEventEnquiry(
    id: string,
    updates: Partial<EventEnquiry>
  ): Promise<EventEnquiry | undefined> {
    await ensureReady();
    const doc = await EventEnquiryModel.findOneAndUpdate(
      { id },
      { $set: { ...updates, updatedAt: new Date().toISOString() } },
      { new: true }
    ).lean();
    if (!doc) return undefined;
    const enq = stripMongoIds<EventEnquiry>(doc);
    await pushAudit(
      'UPDATE_EVENT_ENQUIRY',
      `Updated enquiry ${enq.enquiryNumber} (Status: ${enq.status})`
    );
    return enq;
  },

  async deleteEventEnquiry(id: string): Promise<boolean> {
    await ensureReady();
    const removed = await EventEnquiryModel.findOneAndDelete({ id }).lean();
    if (!removed) return false;
    await pushAudit('DELETE_EVENT_ENQUIRY', `Deleted enquiry ${removed.enquiryNumber}`);
    return true;
  },

  /* ---------------- QUOTATIONS ---------------- */
  async getQuotations(): Promise<Quotation[]> {
    await ensureReady();
    const docs = await QuotationModel.find({}).sort({ createdAt: -1 }).lean();
    return stripMongoIds<Quotation[]>(docs);
  },

  async getQuotationById(id: string): Promise<Quotation | undefined> {
    await ensureReady();
    const doc = await QuotationModel.findOne({ $or: [{ id }, { quotationNumber: id }] }).lean();
    return doc ? stripMongoIds<Quotation>(doc) : undefined;
  },

  async createQuotation(
    input: Omit<Quotation, 'id' | 'quotationNumber' | 'createdAt' | 'updatedAt'>
  ): Promise<Quotation> {
    await ensureReady();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const quotationNumber = `AE-QTN-${new Date().getFullYear()}-${randomNum}`;
    const now = new Date().toISOString();
    const newQuotation: Quotation = {
      ...input,
      id: `qtn-${Date.now()}`,
      quotationNumber,
      createdAt: now,
      updatedAt: now,
    };

    const created = await QuotationModel.create(newQuotation);

    if (newQuotation.enquiryId) {
      const enqUpdates: Record<string, unknown> = {
        quotationId: newQuotation.id,
        updatedAt: now,
      };
      if (newQuotation.status === 'SENT') {
        enqUpdates.status = 'QUOTATION_SENT';
      }
      await EventEnquiryModel.updateOne({ id: newQuotation.enquiryId }, { $set: enqUpdates });
    }

    await pushAudit(
      'CREATE_QUOTATION',
      `Created quotation ${quotationNumber} for ${newQuotation.customerName} (₹${newQuotation.finalAmount.toLocaleString('en-IN')})`
    );
    return stripMongoIds<Quotation>(created.toObject());
  },

  async updateQuotation(id: string, updates: Partial<Quotation>): Promise<Quotation | undefined> {
    await ensureReady();
    const now = new Date().toISOString();
    const doc = await QuotationModel.findOneAndUpdate(
      { id },
      { $set: { ...updates, updatedAt: now } },
      { new: true }
    ).lean();
    if (!doc) return undefined;

    const q = stripMongoIds<Quotation>(doc);
    if (q.enquiryId) {
      const enqUpdates: Record<string, unknown> = { updatedAt: now };
      if (q.status === 'SENT') enqUpdates.status = 'QUOTATION_SENT';
      if (q.status === 'APPROVED') enqUpdates.status = 'APPROVED';
      if (q.status === 'REJECTED') enqUpdates.status = 'REJECTED';
      if (updates.customerFeedback) enqUpdates.customerResponse = updates.customerFeedback;
      await EventEnquiryModel.updateOne({ id: q.enquiryId }, { $set: enqUpdates });
    }

    await pushAudit('UPDATE_QUOTATION', `Updated quotation ${q.quotationNumber} (Status: ${q.status})`);
    return q;
  },

  async deleteQuotation(id: string): Promise<boolean> {
    await ensureReady();
    const removed = await QuotationModel.findOneAndDelete({ id }).lean();
    if (!removed) return false;
    await pushAudit('DELETE_QUOTATION', `Deleted quotation ${removed.quotationNumber}`);
    return true;
  },
};
