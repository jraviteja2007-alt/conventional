import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'AKHEEL EVENTS — Convention Hall & Event Management',
    template: '%s | AKHEEL EVENTS',
  },
  description:
    'Akheel Events is a unified convention hall and event management business offering elegant convention hall bookings and complete event planning services in Tangutur, Prakasam District.',
  keywords: [
    'Akheel Events',
    'Akheel Events Convention Hall',
    'Convention Hall & Event Management',
    'Wedding Planning Tangutur',
    'Convention Hall in Tangutur',
    'Event Management Prakasam',
    'Banquet Hall Ongole',
  ],
  icons: {
    icon: '/images/akheel-logo.jpg',
    shortcut: '/images/akheel-logo.jpg',
    apple: '/images/akheel-logo.jpg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800;900&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-slate-950 text-slate-100 min-h-screen flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
