import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { db } from '@/lib/db';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PackagesSection from '@/components/PackagesSection';
import AiAssistantWidget from '@/components/AiAssistantWidget';

export const metadata = {
  title: 'Packages | AKHEEL EVENTS',
  description:
    'Compare Convention Hall Packages and Event Management Packages at Akheel Events, or request a custom quotation.',
};

async function PackagesPageContent() {
  await connection();
  const [settings, packages, eventPackages] = await Promise.all([
    db.getSettings(),
    db.getPackages(),
    db.getEventPackages(true),
  ]);

  return (
    <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex flex-col">
      <Navbar settings={settings} />
      <main className="flex-1">
        <PackagesSection
          packages={packages}
          eventPackages={eventPackages}
          phone={settings.phone}
        />
      </main>
      <AiAssistantWidget />
      <Footer settings={settings} />
    </div>
  );
}

export default function PackagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FDF2F4] text-[#142347] p-10">Loading...</div>}>
      <PackagesPageContent />
    </Suspense>
  );
}
