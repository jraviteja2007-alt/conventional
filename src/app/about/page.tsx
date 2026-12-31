import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { db } from '@/lib/db';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AboutBrandSection from '@/components/AboutBrandSection';
import BusinessDivisionsSection from '@/components/BusinessDivisionsSection';
import AiAssistantWidget from '@/components/AiAssistantWidget';

export const metadata = {
  title: 'About Us | AKHEEL EVENTS',
  description:
    'Learn about Akheel Events, our Convention Hall Booking & Management division, and our Event Planning & Management division.',
};

async function AboutPageContent() {
  await connection();
  const settings = await db.getSettings();

  return (
    <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex flex-col">
      <Navbar settings={settings} />
      <main className="flex-1">
        <AboutBrandSection settings={settings} fullPage={true} />
        <BusinessDivisionsSection settings={settings} />
      </main>
      <AiAssistantWidget />
      <Footer settings={settings} />
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FDF2F4] text-[#142347] p-10">Loading...</div>}>
      <AboutPageContent />
    </Suspense>
  );
}
