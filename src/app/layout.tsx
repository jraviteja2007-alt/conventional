import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CVR Convention Hall Tangutur | Luxury Wedding Mandapam & AC Banquet Hall',
  description:
    'Premier wedding convention hall and AC banquet venue in Tangutur, Prakasam Dt., AP. 1,500 capacity, central AC, 500-seater dining hall, 8 AC suites, and 120-car parking.',
  icons: {
    icon: '/favicon.ico',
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
