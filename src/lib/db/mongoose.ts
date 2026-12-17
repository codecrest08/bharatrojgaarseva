import mongoose from "mongoose";
import { requireMongoUri } from "@/lib/env";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

global.mongooseCache = cached;

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const uri = requireMongoUri();
    const dbName = process.env.DB_NAME || process.env.MONGODB_DB_NAME || "rojgaar_db";
    cached.promise = mongoose.connect(uri, {
      dbName,
      bufferCommands: false,
    });
  }

  const pending = cached.promise;
  try {
    cached.conn = await pending;
    return cached.conn;
  } catch (error) {
    if (cached.promise === pending) cached.promise = null;
    throw error;
  }
}
