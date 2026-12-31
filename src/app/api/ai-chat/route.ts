import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const query = message.toLowerCase();
    const [settings, halls, packages, eventCategories, eventServices] = await Promise.all([
      await db.getSettings(),
      await db.getHalls(),
      await db.getPackages(),
      await db.getEventCategories(true),
      await db.getEventServices(true),
    ]);

    let responseText = '';
    let suggestedAction = null;

    if (
      query.includes('event') ||
      query.includes('planning') ||
      query.includes('quote') ||
      query.includes('quotation') ||
      query.includes('decor') ||
      query.includes('wedding plan')
    ) {
      responseText =
        `✨ **${settings.name} — Event Planning & Management**:\n\n` +
        `We offer customizable event planning across categories including: ${eventCategories
          .slice(0, 6)
          .map((c) => c.title)
          .join(', ')}.\n\n` +
        `Active configurable services include:\n` +
        eventServices
          .slice(0, 5)
          .map((s) => `• **${s.name}**`)
          .join('\n') +
        `\n\nYou can submit an independent event enquiry or combine event planning with our convention hall for a tailored quotation!`;
      suggestedAction = { label: 'Explore Event Services', url: '/event-services' };
    } else if (
      query.includes('location') ||
      query.includes('where') ||
      query.includes('address') ||
      query.includes('how to reach') ||
      query.includes('reach') ||
      query.includes('ongole') ||
      query.includes('tangutur')
    ) {
      responseText =
        `📍 **Location & Directions for ${settings.name}**:\n\n` +
        `We are located at **${settings.address}** (${settings.landmark}).\n\n` +
        `• **From Ongole**: Approx. 15 km (20 mins drive) via NH16.\n` +
        `• **From Tangutur Railway Station**: Approx. 2 km away.\n\n` +
        `Call us directly at **${settings.phone}** for directions or site visits.`;
      suggestedAction = { label: 'View on Google Maps', url: settings.googleMapsLink };
    } else if (
      query.includes('capacity') ||
      query.includes('how many guests') ||
      query.includes('guest') ||
      query.includes('seating') ||
      query.includes('floating')
    ) {
      const grandHall = halls.find((h) => h.id === 'hall-grand-kalyana') || halls[0];
      const miniHall = halls.find((h) => h.id === 'hall-mini-banquet') || halls[1];
      responseText =
        `🏛️ **Convention Hall Seating & Dining Capacity**:\n\n` +
        (grandHall
          ? `1. **${grandHall.name}**: **${grandHall.capacitySeated} seated** / up to **${grandHall.capacityFloating} floating** guests.\n`
          : '') +
        (miniHall
          ? `2. **${miniHall.name}**: **${miniHall.capacitySeated} seated** / up to **${miniHall.capacityFloating} floating** guests.\n`
          : '') +
        `3. **Dining Hall**: **500 seated guests per batch** with commercial kitchen facilities.`;
      suggestedAction = { label: 'Explore Convention Halls', url: '/convention-hall' };
    } else if (
      query.includes('price') ||
      query.includes('cost') ||
      query.includes('package') ||
      query.includes('rate') ||
      query.includes('charges')
    ) {
      responseText =
        `💰 **Convention Hall & Event Packages**:\n\n` +
        packages
          .map(
            (p) =>
              `• **${p.name}**: ₹${p.price.toLocaleString('en-IN')} (${p.duration} slot, up to ${p.guestCapacity} guests)`
          )
          .join('\n') +
        `\n\nEvent Management packages are tailored via custom quotations based on your selected services. Hall bookings require a **${settings.advancePercentage}%** advance (${settings.gstPercentage}% GST applicable).`;
      suggestedAction = { label: 'View All Packages', url: '/packages' };
    } else if (query.includes('parking') || query.includes('car') || query.includes('bike')) {
      responseText =
        `🚗 **Parking Facilities at ${settings.name}**:\n\n` +
        `Our convention campus accommodates **120+ cars** and **300+ two-wheelers** with paved gated parking.`;
      suggestedAction = { label: 'View Venue Facilities', url: '/convention-hall#facilities' };
    } else if (
      query.includes('ac') ||
      query.includes('air condition') ||
      query.includes('generator') ||
      query.includes('power') ||
      query.includes('rooms')
    ) {
      responseText =
        `❄️ **Venue Amenities & Facilities**:\n\n` +
        `• **Air Conditioning**: Central chilled-water AC across the main auditorium and dining hall.\n` +
        `• **Power Backup**: 125 kVA Silent Generator backup.\n` +
        `• **Guest Suites**: 8 Ensuite AC Suites with vanity mirrors.\n` +
        `• **Accessibility**: Wheelchair ramps and ground-floor restrooms.`;
      suggestedAction = { label: 'Explore Convention Hall', url: '/convention-hall' };
    } else if (query.includes('availab') || query.includes('free') || query.includes('date') || query.includes('book')) {
      responseText =
        `📅 **Booking & Enquiry Options**:\n\n` +
        `With **${settings.name}**, you can:\n` +
        `1. Check live Convention Hall slot availability and book directly.\n` +
        `2. Submit an Event Management enquiry for a custom quotation.\n` +
        `3. Request a Complete Solution combining our hall + event planning services.`;
      suggestedAction = { label: 'Open Booking & Enquiry Hub', url: '/book' };
    } else {
      responseText =
        `Namaste! Welcome to **${settings.name}** (${settings.brandPositioning || 'Convention Hall & Event Management'}).\n\n` +
        `I can help you with:\n` +
        `• **Convention Hall Booking**: Live slot availability, capacities, facilities & hall packages\n` +
        `• **Event Planning & Management**: Event categories, configurable services & custom quotations\n` +
        `• **Complete Event Solutions**: Combining venue booking with event coordination\n\n` +
        `How would you like to plan your celebration today?`;
      suggestedAction = { label: 'Book Now / Request Quote', url: '/book' };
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
