import React, { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { db } from '@/lib/db';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy | AKHEEL EVENTS',
  description: 'Data security, privacy practices, and personal data handling by Akheel Events.',
};

async function PrivacyContent() {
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
            <h1 className="text-3xl font-serif font-bold text-[#142347]">Privacy Policy</h1>
            <p className="text-xs text-[#625565] mt-1">
              Customer Data Protection & Privacy Assurance — {settings.name}
            </p>
          </div>

          <div className="space-y-5 text-xs sm:text-sm text-[#364468] leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-[#9E4554]">1. Information We Collect</h2>
              <p>
                We collect essential customer contact information (Name, Mobile Phone, Email, Address) solely for generating legal tax invoices, booking confirmations, security passes, and emergency coordination during event execution.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-[#9E4554]">2. Payment Security</h2>
              <p>
                All online payments are processed through PCI-DSS certified payment gateways (Razorpay). We do not store credit/debit card numbers, CVVs, or netbanking passwords on our servers.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif font-bold text-[#9E4554]">3. CCTV Surveillance</h2>
              <p>
                For guest security and vehicle safety, 24/7 CCTV surveillance cameras are operating in common campus areas, parking gates, and entry points. Green rooms and private bridal dressing suites have zero surveillance.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FDF2F4] text-[#142347] p-10">Loading...</div>}>
      <PrivacyContent />
    </Suspense>
  );
}
