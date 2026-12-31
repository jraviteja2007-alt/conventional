import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __mongooseConnectionCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.__mongooseConnectionCache ?? {
  conn: null,
  promise: null,
};

if (!globalThis.__mongooseConnectionCache) {
  globalThis.__mongooseConnectionCache = cached;
}

function resolveDbName(uri: string): string | undefined {
  if (process.env.MONGODB_DB) {
    return process.env.MONGODB_DB;
  }
  try {
    const withoutQuery = uri.split('?')[0];
    const lastSlash = withoutQuery.lastIndexOf('/');
    const protocolSlash = uri.indexOf('://') + 2;
    if (lastSlash > protocolSlash && lastSlash === withoutQuery.length - 1) {
      return 'akheel_events';
    }
    if (lastSlash > protocolSlash) {
      const dbSegment = withoutQuery.slice(lastSlash + 1).trim();
      return dbSegment || 'akheel_events';
    }
  } catch {
    // Fallback to default database name
  }
  return 'akheel_events';
}

export async function connectMongo(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      'MONGODB_URI environment variable is not defined. Please configure MONGODB_URI in your environment.'
    );
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const dbName = resolveDbName(uri);
    cached.promise = mongoose
      .connect(uri, {
        dbName,
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
