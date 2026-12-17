# AKHEEL EVENTS — Convention Hall & Event Management

> **Live Website:** [https://conventional.onrender.com/](https://conventional.onrender.com/)  
> **Unified Convention Hall Booking & Event Planning Platform** — Tangutur, Prakasam District, Andhra Pradesh.

---

## Business Divisions

### 1. Convention Hall Booking & Management (`/convention-hall`, `/book?mode=hall`)
- Grand Kalyana Mandapam, Sannidhi Mini AC Banquet Hall, and Annapoorna Dining Hall
- Live slot availability checking (Morning, Evening, Full Day) with double-booking prevention
- Curated venue packages, add-on services, coupon discounts (`AKHEELWELCOME`, `ROYAL10`, `FLAT5000`), and printable GST booking vouchers

### 2. Event Planning & Management (`/event-services`, `/book?mode=event`)
- Configurable event categories (Weddings, Receptions, Engagements, Birthdays, Corporate Events, and Custom Events)
- Admin-configurable service catalogue and custom event management packages
- Independent event enquiry & quotation workflow with downloadable PDF quotations

### 3. Complete Event Solution (`/book?mode=complete`)
- Combined Convention Hall reservation + Event Planning coordination in a unified workflow

---

## Quick Portal Links & Demo Credentials

- **Public Website**: [https://conventional.onrender.com/](https://conventional.onrender.com/) (or `http://localhost:3000` locally)
- **Customer Portal (`/my-bookings`)**: Lookup bookings, enquiries & quotations by phone (`+91 98480 11223`, `+91 97011 44556`) or email
- **Portal Login (`/login`) & Executive Admin Console (`/admin`)**:
  - **Super Admin**: `admin@akheelevents.com` / `admin123` (1-Click Quick Access available)
  - **Customer**: `customer@cvrconvention.com` / `customer123`

---

## Technology Stack

- **Framework**: Next.js 16.5.2 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`), Logo Baby-Pink & Royal-Navy Theme, Lucide Icons
- **Data Persistence**: File-backed JSON store (`src/lib/db.ts` & `data/database.json`) with `/tmp` fallback for serverless/cloud hosts
- **PDF & Reporting**: Client-side PDF quotation generator (`src/lib/pdf.ts`) and CSV booking exports

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.
