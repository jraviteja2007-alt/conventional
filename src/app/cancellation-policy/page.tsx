import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { db } from '@/lib/db';
import { ArrowLeft, AlertCircle } from 'lucide-react';

export const metadata = {
  title: 'Cancellation & Refund Policy | CVR Convention Hall Tangutur',
  description: 'Detailed cancellation timeline, refund percentages, and rescheduling rules for CVR Convention Hall.',
};

export default function CancellationPage() {
  const settings = db.getSettings();

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <Navbar settings={settings} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-amber-400 hover:text-amber-300 font-semibold mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        <div className="space-y-6 bg-slate-900/80 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="border-b border-slate-800 pb-4">
            <h1 className="text-3xl font-serif font-bold text-white">Cancellation & Refund Policy</h1>
            <p className="text-xs text-slate-400 mt-1">
              Transparent, business-friendly cancellation rules for {settings.name}
            </p>
          </div>

          <div className="space-y-5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
              <span>
                All cancellations must be requested formally through the Customer Portal or by submitting written notice to the manager.
              </span>
            </div>

            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-amber-400">1. Notice Period & Refund Slabs</h2>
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
              <h2 className="text-base font-serif font-bold text-amber-400">2. Free Date Rescheduling</h2>
              <p>
                Customers are allowed one complimentary date rescheduling if requested at least 21 days in advance, subject to slot availability in the same or next calendar season.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-amber-400">3. Refund Processing Timeline</h2>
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
