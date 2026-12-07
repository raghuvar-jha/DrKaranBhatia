import mongoose from "mongoose";

type Cache = { promise: Promise<typeof mongoose> | null };

// On `globalThis`, so hot reloads in dev and warm serverless invocations reuse
// one connection pool instead of opening a new one each time.
const globalForDb = globalThis as typeof globalThis & { mongooseCache?: Cache };
const cache = (globalForDb.mongooseCache ??= { promise: null });

export function connectDb() {
  cache.promise ??= connect().catch((error: unknown) => {
    cache.promise = null; // let the next call try again
    throw error;
  });
  return cache.promise;
}

async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. See .env.example.");

  return mongoose.connect(uri, {
    // Fail fast instead of queueing queries while the database is unreachable.
    bufferCommands: false,
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 10,
    // scripts/seed.ts creates the collections and indexes.
    autoCreate: false,
    autoIndex: false,
  });
}
