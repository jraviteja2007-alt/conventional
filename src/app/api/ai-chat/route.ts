import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const query = message.toLowerCase();
    const settings = db.getSettings();
    const halls = db.getHalls();
    const packages = db.getPackages();
    const facilities = db.getFacilities();

    let responseText = '';
    let suggestedAction = null;

    if (query.includes('location') || query.includes('where') || query.includes('address') || query.includes('how to reach') || query.includes('reach') || query.includes('ongole') || query.includes('tangutur')) {
      responseText = `📍 **Location & Directions for ${settings.name}**:\n\n` +
        `We are located at **${settings.address}** (${settings.landmark}).\n\n` +
        `• **From Ongole**: Just 15 km (approx. 20 mins drive) via NH16.\n` +
        `• **From Tangutur Railway Station**: Just 2 km away.\n` +
        `• **Landmark**: Right adjacent to the Indian Oil Petrol Station on Kondepi Road.\n\n` +
        `Call us directly at **${settings.phone}** if you need real-time navigation assistance!`;
      suggestedAction = { label: 'View on Google Maps', url: settings.googleMapsLink };
    } else if (query.includes('capacity') || query.includes('how many guests') || query.includes('guest') || query.includes('seating') || query.includes('floating')) {
      const grandHall = halls.find(h => h.id === 'hall-grand-kalyana');
      const miniHall = halls.find(h => h.id === 'hall-mini-banquet');
      responseText = `🏛️ **Seating & Dining Capacity Overview**:\n\n` +
        `1. **${grandHall?.name}**: Accommodates **${grandHall?.capacitySeated} seated** guests and up to **${grandHall?.capacityFloating} floating** guests. Stage size is 45 ft x 22 ft, with 12,000 sq.ft pillar-free space.\n` +
        `2. **${miniHall?.name}**: Perfect for **${miniHall?.capacitySeated} seated** and up to **${miniHall?.capacityFloating} floating** guests.\n` +
        `3. **Annapoorna Dining Hall**: **500 seated guests per batch** with ultra-hygienic stainless steel commercial kitchen.`;
      suggestedAction = { label: 'Explore All Halls', url: '/#halls' };
    } else if (query.includes('price') || query.includes('cost') || query.includes('package') || query.includes('rate') || query.includes('charges')) {
      responseText = `💰 **Transparent Pricing & Packages**:\n\n` +
        packages.map(p => `• **${p.name}**: ₹${p.price.toLocaleString('en-IN')} (${p.duration} slot, up to ${p.guestCapacity} guests)\n  *Includes: ${p.includedServices.slice(0, 3).join(', ')}...*`).join('\n\n') +
        `\n\nAll bookings require an advance of **${settings.advancePercentage}%** to lock the slot. Applicable GST is **${settings.gstPercentage}%**. Use coupon **CVRWELCOME** for 5% off!`;
      suggestedAction = { label: 'View All Packages', url: '/#packages' };
    } else if (query.includes('parking') || query.includes('car') || query.includes('bike')) {
      responseText = `🚗 **Parking Facilities at ${settings.name}**:\n\n` +
        `We have an extensive, dedicated, illuminated paved parking campus accommodating **120+ 4-wheelers** and **300+ 2-wheelers**.\n\n` +
        `We also offer uniformed valet parking attendants and traffic marshals to ensure hassle-free vehicle entry and exit.`;
      suggestedAction = { label: 'Check Facilities', url: '/#facilities' };
    } else if (query.includes('ac') || query.includes('air condition') || query.includes('generator') || query.includes('power') || query.includes('rooms')) {
      responseText = `❄️ **Luxury Amenities & Facilities**:\n\n` +
        `• **Air Conditioning**: 100% Central Chilled-Water AC (75 TR capacity) across the main auditorium, stage, and dining hall.\n` +
        `• **Power Backup**: Heavy-duty 125 kVA Kirloskar Silent Generator with 0-second automatic changeover.\n` +
        `• **Guest Rooms**: 8 Ensuite Luxury AC Suites with Hollywood vanity dressing mirrors and hot water.\n` +
        `• **Accessibility**: Wheelchair ramps and senior-friendly ground-floor restrooms.`;
      suggestedAction = { label: 'View Photos & Amenities', url: '/#facilities' };
    } else if (query.includes('availab') || query.includes('free') || query.includes('date') || query.includes('book')) {
      responseText = `📅 **Checking Real-time Availability**:\n\n` +
        `You can instantly check live slot availability (Morning, Evening, or Full Day) right on our website calendar without waiting for a phone callback!\n\n` +
        `Our backend prevents double bookings and locks your slot immediately with a booking confirmation and invoice.`;
      suggestedAction = { label: 'Open Availability Calendar', url: '/#availability' };
    } else {
      responseText = `Namaste! Welcome to **${settings.name}**, Tangutur.\n\n` +
        `I am your 24/7 AI Event Concierge. I can assist you with:\n` +
        `• Real-time Hall Availability & Double-booking check\n` +
        `• Wedding, Reception & Corporate Packages and Pricing\n` +
        `• Seating (up to 1,500 guests) & Dining Capacities\n` +
        `• Central AC, 125 kVA Genset, 120-car Parking & 8 AC Suites\n` +
        `• Highway directions from Ongole or Tangutur station\n\n` +
        `What can I help you plan today?`;
      suggestedAction = { label: 'Book Your Event', url: '/book' };
    }

    return NextResponse.json({
      reply: responseText,
      suggestedAction,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
