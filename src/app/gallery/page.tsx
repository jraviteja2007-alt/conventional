import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { db } from '@/lib/db';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import InteractiveGallery from '@/components/InteractiveGallery';
import AiAssistantWidget from '@/components/AiAssistantWidget';

export const metadata = {
  title: 'Gallery | AKHEEL EVENTS',
  description:
    'Explore verified photographs and videos of Akheel Events convention halls, stage decorations, and celebrations.',
};

async function GalleryPageContent() {
  await connection();
  const settings = await db.getSettings();

  return (
    <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex flex-col">
      <Navbar settings={settings} />
      <main className="flex-1">
        <InteractiveGallery />
      </main>
      <AiAssistantWidget />
      <Footer settings={settings} />
    </div>
  );
}

export default function GalleryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FDF2F4] text-[#142347] p-10">Loading...</div>}>
      <GalleryPageContent />
    </Suspense>
  );
}
