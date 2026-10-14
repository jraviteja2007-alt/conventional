# CVR Convention Hall — Booking & Management System

> **A Production-Ready, Full-Stack Convention Center Reservation & Executive Operations Platform**  
> Specially customized for **CVR Convention Hall**, Tangutur, Prakasam District, Andhra Pradesh (Near Indian Petrol Station).

---

## 🌟 Demo Highlights for Presentation

- **Public Landing Page**: `http://localhost:3000`
- **Multi-Step Booking Funnel**: `http://localhost:3000/book`
- **Customer Reservation & Invoices Portal**: `http://localhost:3000/my-bookings`
- **Executive Admin Dashboard**: `http://localhost:3000/admin`
- **24/7 AI Event Concierge**: Floating button on every page with real-time venue intelligence.

### 🔑 Instant Demo Login Credentials

| Role | Email | Password | Quick Action |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@cvrconvention.com` | `admin123` | **1-Click Instant Login Button** on `/admin` |
| **Customer** | `customer@cvrconvention.com` | `customer123` | Search phone: `+91 98480 11223` on `/my-bookings` |

---

## 🏛️ Venue Specifications (CVR Convention Hall, Tangutur)

- **Location**: Near Indian Petrol Station, Kondepi Road, Tangutur - 523274, Prakasam Dt., AP (NH16 corridor)
- **Direct Transit**: 15 km from Ongole City Center, 2 km from Tangutur Railway Station
- **Auditorium Capacity**: 950 Seated Guests, up to 1,500 Floating Guests (12,000 sq.ft pillar-free hall)
- **Air Conditioning**: 100% Central Chilled-Water Plant (75 TR) across Auditorium, Stage & Dining
- **Power Backup**: Heavy-Duty 125 kVA Kirloskar Silent Generator (0-second auto changeover)
- **Dining Hall**: Annapoorna Royal Dining Plaza with 500 seated capacity per batch & commercial kitchen
- **Guest Suites**: 8 Ensuite Luxury Air-Conditioned Suites with Hollywood vanity dressing mirrors
- **Parking Campus**: 120+ Cars, 300+ Two-wheelers with dedicated valet marshals

---

## 🚀 Key Modules & Capabilities

### 1. Public Experience & Landing Page (`/`)
- **Royal South Indian Aesthetic**: Deep maroon (`#7A0C22`), metallic gold (`#D4AF37`), slate-950 backdrop, and Cinzel/Plus Jakarta Sans typography.
- **Hero Section & Quick Availability Widget**: Select Hall, Date, Slot, and Guests to immediately verify slot status.
- **Hall Explorer & Comparison Matrix**: Side-by-side comparison modal between Grand Kalyana Mandapam, Sannidhi Mini Banquet, and Annapoorna Dining Hall.
- **Live Availability Calendar**: Interactive calendar preventing double-bookings.
- **Curated Packages**: Silver Classic, Gold Elegance (Most Popular), Platinum Royal Wedding, and Corporate Conclave.
- **Categorized Photo Gallery with Lightbox**: High-res images of Mandapam, Stage, Dining, and Suites with full-screen zoom.
- **Verified Customer Testimonials & Reviews**: 4.9/5 star ratings with an interactive review submission modal.
- **Location, Map & Directions**: Embedded Google Maps, GPS coordinates, distance markers, and WhatsApp/Call CTAs.

### 2. Multi-Step Booking Funnel (`/book`)
1. **Step 1: Hall & Time Slot** (Morning, Evening, Full Day) with live collision check.
2. **Step 2: Curated Package Selection** with feature breakdown.
3. **Step 3: Add-on Custom Services** (20ft P3 LED Wall, 4K Drone Photography, Valet attendants, Catering).
4. **Step 4: Customer Details & Coupon Code** (Supports `CVRWELCOME`, `ROYAL10`, `FLAT5000`).
5. **Step 5: Transparent Billing Breakdown** (Base rental + Packages + Add-ons - Discount + 18% GST).
6. **Step 6: Razorpay Payment Simulation** (Pay 25% Advance Token or 100% Full Amount).
7. **Step 7: Instant Booking Confirmation Voucher**:
   - Generates unique Booking Number (`CVR-2026-XXXX`).
   - Formal Printable Tax Invoice with GSTIN breakdown and Security QR Code badge.
   - Celebration confetti animation.

### 3. Customer Dashboard (`/my-bookings`)
- Instant reservation lookup by mobile number or email.
- Real-time event status tracking (Confirmed, Pending, Cancelled).
- View and print formal tax invoice vouchers.
- Cancellation and rescheduling requests.

### 4. Executive Admin Dashboard (`/admin`)
- **KPI Metrics**: Total Bookings, Confirmed Revenue, Contracted Pipeline, and Pending Leads.
- **Bookings Manager**: Search, filter by status, approve pending events, mark payments received, and cancel/delete records.
- **Maintenance & Slot Blocker**: Tool for locking dates for deep sanitation, AC servicing, or private owner holds.
- **Enquiries CRM**: Track incoming leads with 1-click Call, WhatsApp, and "Mark Converted" actions.
- **Packages & Halls Manager**: Edit capacities, dimensions, inclusions, and prices.
- **Business Settings**: Update Hall Name, Tagline, Phone, Email, WhatsApp, Advance %, and GST rate.
- **1-Click CSV Report Export**: Instant download of all reservations for offline accounting and Excel.

### 5. 24/7 AI Event Concierge Widget
- Accessible from any page via the floating widget in the bottom-right corner.
- Answers questions regarding seating capacity, package pricing, catering facilities, generator backup, and driving directions from Ongole/Tangutur.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS, Lucide React Icons, Canvas Confetti
- **Typography**: Google Fonts (Cinzel + Plus Jakarta Sans)
- **Data Persistence**: File-backed relational JSON database (`src/lib/db.ts` & `data/database.json`) with atomic writes, ensuring zero external setup and 100% data durability across restarts.
- **Payment Architecture**: Razorpay integration flow with simulated secure verification and transaction ID generation.
- **SEO & Structured Data**: Schema.org `EventVenue` and `LocalBusiness` JSON-LD tags.

---

## 📦 How to Run Locally

```bash
# 1. Install dependencies (already installed)
npm install

# 2. Start development server
npm run dev

# 3. Open your browser
http://localhost:3000
```
