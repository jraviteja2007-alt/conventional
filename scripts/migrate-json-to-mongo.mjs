import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function resolveDbName(uri) {
  if (process.env.MONGODB_DB) return process.env.MONGODB_DB;
  const withoutQuery = uri.split('?')[0];
  const lastSlash = withoutQuery.lastIndexOf('/');
  const protocolSlash = uri.indexOf('://') + 2;
  if (lastSlash > protocolSlash && lastSlash < withoutQuery.length - 1) {
    return withoutQuery.slice(lastSlash + 1).trim() || 'akheel_events';
  }
  return 'akheel_events';
}

function slotKeysFor(slot) {
  return slot === 'FULL_DAY' ? ['MORNING', 'EVENING'] : [slot];
}

async function main() {
  loadEnvFile(path.join(process.cwd(), '.env.local'));
  loadEnvFile(path.join(process.cwd(), '.env'));

  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<db_username>') || uri.includes('<db_password>')) {
    console.error(
      'ERROR: MONGODB_URI is missing or still contains placeholder values (<db_username>/<db_password>).'
    );
    process.exit(1);
  }

  const jsonPath = path.join(process.cwd(), 'data', 'database.json');
  if (!fs.existsSync(jsonPath)) {
    console.error('ERROR: data/database.json not found.');
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const dbName = resolveDbName(uri);

  await mongoose.connect(uri, {
    dbName,
    serverSelectionTimeoutMS: 12000,
  });

  const db = mongoose.connection.db;
  console.log(`Connected to MongoDB Atlas database "${dbName}".`);

  // 1. Settings
  if (raw.settings) {
    await db.collection('settings').updateOne(
      { key: 'default' },
      { $set: { key: 'default', ...raw.settings } },
      { upsert: true }
    );
  }

  // 2. Standard id-keyed collections
  const idCollections = [
    ['halls', raw.halls || []],
    ['packages', raw.packages || []],
    ['services', raw.services || []],
    ['facilities', raw.facilities || []],
    ['bookings', raw.bookings || []],
    ['enquiries', raw.enquiries || []],
    ['reviews', raw.reviews || []],
    ['auditLogs', raw.auditLogs || []],
    ['gallery', raw.gallery || []],
    ['eventCategories', raw.eventCategories || []],
    ['eventServices', raw.eventServices || []],
    ['eventPackages', raw.eventPackages || []],
    ['eventEnquiries', raw.eventEnquiries || []],
    ['quotations', raw.quotations || []],
  ];

  for (const [colName, items] of idCollections) {
    const col = db.collection(colName);
    for (const item of items) {
      if (!item || !item.id) continue;
      await col.updateOne({ id: item.id }, { $set: item }, { upsert: true });
    }
    const count = await col.countDocuments();
    console.log(`- ${colName}: source=${items.length}, mongoTotal=${count}`);
  }

  // 3. Coupons (unique uppercase code)
  const coupons = raw.coupons || [];
  const couponCol = db.collection('coupons');
  for (const c of coupons) {
    if (!c || !c.code) continue;
    const normalized = { ...c, code: String(c.code).trim().toUpperCase() };
    await couponCol.updateOne({ code: normalized.code }, { $set: normalized }, { upsert: true });
  }
  console.log(`- coupons: source=${coupons.length}, mongoTotal=${await couponCol.countDocuments()}`);

  // 4. Users (deduplicate IDs and normalize emails)
  const usersCol = db.collection('users');
  const seenIds = new Set();
  const users = raw.users || [];
  for (let i = 0; i < users.length; i++) {
    const u = users[i];
    if (!u || !u.email) continue;
    let uid = u.id || `user-${i}`;
    if (seenIds.has(uid)) {
      uid = uid === 'user-admin' ? 'user-admin-legacy' : `${uid}-${i}`;
    }
    seenIds.add(uid);
    const normalized = { ...u, id: uid, email: String(u.email).trim().toLowerCase() };
    await usersCol.updateOne({ id: normalized.id }, { $set: normalized }, { upsert: true });
  }
  console.log(`- users: source=${users.length}, mongoTotal=${await usersCol.countDocuments()}`);

  // 5. Booking Slot Locks for existing active bookings
  const locksCol = db.collection('booking_slot_locks');
  await locksCol.createIndex({ hallId: 1, eventDate: 1, slotKey: 1 }, { unique: true });
  for (const b of raw.bookings || []) {
    if (!b || b.bookingStatus === 'CANCELLED') continue;
    for (const slotKey of slotKeysFor(b.timeSlot)) {
      await locksCol.updateOne(
        { hallId: b.hallId, eventDate: b.eventDate, slotKey },
        { $set: { hallId: b.hallId, eventDate: b.eventDate, slotKey, bookingId: b.id } },
        { upsert: true }
      );
    }
  }
  console.log(`- booking_slot_locks: mongoTotal=${await locksCol.countDocuments()}`);

  await mongoose.disconnect();
  console.log('Migration complete.');
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
