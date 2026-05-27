// ==============================================
// MongoDB Native Driver Singleton
// ==============================================
// Global connection pool handler for MongoDB Atlas.
// Prevents connection exhaustion in development mode.
// Exports database reference and collection accessors.

import { MongoClient, Db, Document } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI environment variable is not defined");
}

const mongodbUri: string = MONGODB_URI;

interface GlobalMongoDBConnection {
  client?: MongoClient;
  db?: Db;
}

const globalMongoDB = globalThis as unknown as GlobalMongoDBConnection;

let client: MongoClient;
let db: Db;

export async function connectToDatabase(): Promise<{
  client: MongoClient;
  db: Db;
}> {
  if (globalMongoDB.client && globalMongoDB.db) {
    console.log("✓ MongoDB: Using cached connection");
    return {
      client: globalMongoDB.client,
      db: globalMongoDB.db,
    };
  }

  console.log("⏳ MongoDB: Connecting to Atlas...");
  client = new MongoClient(mongodbUri, {
    maxPoolSize: 10,
    minPoolSize: 2,
  });

  await client.connect();
  db = client.db("talentstage");

  globalMongoDB.client = client;
  globalMongoDB.db = db;

  console.log("✓ MongoDB: Connected successfully");
  return { client, db };
}

export async function getDB(): Promise<Db> {
  if (globalMongoDB.db) {
    return globalMongoDB.db;
  }
  const { db } = await connectToDatabase();
  console.log("✓ MongoDB: Database reference obtained");
  return db;
}

// Collection accessors with type safety
export async function getCollection<T extends Document>(
  collectionName: string,
) {
  const db = await getDB();
  return db.collection<T>(collectionName);
}

// Ensure indexes are created on app startup
export async function ensureIndexes() {
  const db = await getDB();

  // profiles collection indexes
  await db.collection("profiles").createIndex({ email: 1 }, { unique: true });
  await db.collection("profiles").createIndex({ createdAt: -1 });

  // jobs collection indexes
  await db.collection("jobs").createIndex({ clientId: 1 });
  await db.collection("jobs").createIndex({ createdAt: -1 });
  await db.collection("jobs").createIndex({ skillsRequired: 1 });

  // bids collection indexes
  await db.collection("bids").createIndex({ jobId: 1 });
  await db.collection("bids").createIndex({ freelancerId: 1 });
  await db.collection("bids").createIndex({ createdAt: -1 });

  // contracts collection indexes
  await db.collection("contracts").createIndex({ jobId: 1 });
  await db.collection("contracts").createIndex({ freelancerId: 1 });
  await db.collection("contracts").createIndex({ clientId: 1 });

  // messages collection indexes
  await db.collection("messages").createIndex({ threadId: 1 });
  await db.collection("messages").createIndex({ createdAt: -1 });
  await db.collection("messages").createIndex({ senderId: 1 });
}
