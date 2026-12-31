import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { db } from '@/lib/db';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import EventServicesClient from '@/components/EventServicesClient';
import AiAssistantWidget from '@/components/AiAssistantWidget';

export const metadata = {
  title: 'Event Planning & Management Services | AKHEEL EVENTS',
  description:
    'Explore configurable event planning categories, service catalogue, event packages, and submit an event enquiry or quotation request with Akheel Events.',
};

async function EventServicesPageContent() {
  await connection();
  const [settings, categories, services, eventPackages] = await Promise.all([
    db.getSettings(),
    db.getEventCategories(false),
    db.getEventServices(false),
    db.getEventPackages(false),
  ]);

  return (
    <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex flex-col">
      <Navbar settings={settings} />
      <main className="flex-1">
        <EventServicesClient
          categories={categories}
          services={services}
          eventPackages={eventPackages}
          settings={settings}
        />
      </main>
      <AiAssistantWidget />
      <Footer settings={settings} />
    </div>
  );
}

export default function EventServicesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FDF2F4] text-[#142347] p-10">Loading...</div>}>
      <EventServicesPageContent />
    </Suspense>
  );
}
