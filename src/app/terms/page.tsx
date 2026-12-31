import React, { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { db } from '@/lib/db';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Terms & Conditions | AKHEEL EVENTS',
  description: 'Booking terms, event planning terms, venue rules, and payment guidelines for Akheel Events.',
};

async function TermsContent() {
  await connection();
  const settings = await db.getSettings();

  return (
    <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex flex-col justify-between">
      <Navbar settings={settings} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-[#9E4554] hover:text-[#8E3545] font-semibold mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        <div className="space-y-6 bg-white/90 border border-[#E8BFC6] rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="border-b border-[#E8BFC6] pb-4">
            <h1 className="text-3xl font-serif font-bold text-[#142347]">Terms & Conditions</h1>
            <p className="text-xs text-[#625565] mt-1">
              Official Booking Agreement & Hall Regulations — {settings.name}, Tangutur
            </p>
          </div>

          <div className="space-y-5 text-xs sm:text-sm text-[#364468] leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-[#9E4554]">1. Booking Confirmation & Advance</h2>
              <p>
                A booking is confirmed only upon receipt of the mandatory advance payment of {settings.advancePercentage}%. Verbal reservations or inquiry submissions do not hold a slot.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-[#9E4554]">2. Time Slots & Overstay Charges</h2>
              <p>
                • Morning Slot: 6:00 AM to 2:00 PM.<br />
                • Evening Slot: 4:00 PM to 11:30 PM.<br />
                • Full Day: 6:00 AM to next morning 5:00 AM.<br />
                Overstay beyond the allotted slot requires prior approval from the venue manager and incurs an hourly surcharge of ₹5,000/hour.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-[#9E4554]">3. Power Backup & Air Conditioning</h2>
              <p>
                The venue is equipped with a 125 kVA generator. Fuel for generator operation during electrical outages for the contracted event duration is included in full packages. AC is operated at standard 22°C-24°C comfort setting.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-[#9E4554]">4. Catering & Kitchen Usage</h2>
              <p>
                Outside catering vendors must maintain strict hygiene in the Annapoorna dining hall. Separate cooking bays are provided for vegetarian and non-vegetarian food preparation. Solid waste must be bagged and deposited in the designated compactor zone.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-[#9E4554]">5. Sound & Music Regulations</h2>
              <p>
                In compliance with local government regulations, outdoor loudspeaker decibel levels must be reduced after 10:00 PM. Indoor auditorium acoustic sound systems may continue throughout the event.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}

export default function TermsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FDF2F4] text-[#142347] p-10">Loading...</div>}>
      <TermsContent />
    </Suspense>
  );
}
