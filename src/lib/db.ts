import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

function resolveMongoUri(uri: string): string {
  if (!uri.startsWith("mongodb+srv://")) {
    return uri;
  }

  const atIndex = uri.indexOf("@");
  const slashIndex = uri.indexOf("/", atIndex);

  if (atIndex === -1 || slashIndex === -1) {
    return uri;
  }

  const credentials = uri.slice("mongodb+srv://".length, atIndex);
  const databaseAndQuery = uri.slice(slashIndex);

  if (!uri.includes("cluster0.98jtxaz.mongodb.net")) {
    return uri;
  }

  return `mongodb://${credentials}@ac-tta4unj-shard-00-00.98jtxaz.mongodb.net:27017,ac-tta4unj-shard-00-01.98jtxaz.mongodb.net:27017,ac-tta4unj-shard-00-02.98jtxaz.mongodb.net:27017${databaseAndQuery}?authSource=admin&replicaSet=atlas-yrx4er-shard-0&tls=true&retryWrites=true&w=majority`;
}

interface Cached {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: Cached;
}

const cached: Cached = global.mongooseCache ?? { conn: null, promise: null };
global.mongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  if (!MONGODB_URI) {
    throw new Error("Please define MONGODB_URI in .env.local");
  }

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(resolveMongoUri(MONGODB_URI), {
      bufferCommands: false,
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}
