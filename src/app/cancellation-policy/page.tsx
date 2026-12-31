import React, { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { db } from '@/lib/db';
import { ArrowLeft, AlertCircle } from 'lucide-react';

export const metadata = {
  title: 'Cancellation & Refund Policy | AKHEEL EVENTS',
  description: 'Detailed cancellation timeline, refund rules, and rescheduling policies for Akheel Events.',
};

async function CancellationContent() {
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
            <h1 className="text-3xl font-serif font-bold text-[#142347]">Cancellation & Refund Policy</h1>
            <p className="text-xs text-[#625565] mt-1">
              Transparent, business-friendly cancellation rules for {settings.name}
            </p>
          </div>

          <div className="space-y-5 text-xs sm:text-sm text-[#364468] leading-relaxed">
            <div className="p-4 rounded-2xl bg-[#FCE8EC] border border-[#E2A8B2] text-[#8F3A49] text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-[#9E4554] shrink-0" />
              <span>
                All cancellations must be requested formally through the Customer Portal or by submitting written notice to the manager.
              </span>
            </div>

            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-[#9E4554]">1. Notice Period & Refund Slabs</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>30+ Days Prior to Event Date:</strong> {settings.refundPercentage}% refund of the advance token amount paid.
                </li>
                <li>
                  <strong>15 to 29 Days Prior to Event Date:</strong> 50% refund of the advance token amount paid.
                </li>
                <li>
                  <strong>Less than 15 Days Prior to Event Date:</strong> No refund on advance amount, as the hall slot was blocked from other prospective wedding families.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-[#9E4554]">2. Free Date Rescheduling</h2>
              <p>
                Customers are allowed one complimentary date rescheduling if requested at least 21 days in advance, subject to slot availability in the same or next calendar season.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-[#9E4554]">3. Refund Processing Timeline</h2>
              <p>
                Approved refunds are processed via the original payment method (Razorpay / UPI / Bank transfer) within 5 to 7 business banking days.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}

export default function CancellationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FDF2F4] text-[#142347] p-10">Loading...</div>}>
      <CancellationContent />
    </Suspense>
  );
}
