import { MongoClient } from "mongodb";

let mongoClientPromise;

export function isContactStorageEnabled() {
  return Boolean(process.env.MONGODB_URI?.trim());
}

function getMongoClient() {
  const connectionString = process.env.MONGODB_URI?.trim();
  if (!connectionString) return null;

  if (!mongoClientPromise) {
    const client = new MongoClient(connectionString, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 5_000,
    });

    mongoClientPromise = client.connect().catch((error) => {
      mongoClientPromise = undefined;
      throw error;
    });
  }

  return mongoClientPromise;
}

export async function saveContactMessage({ name, email, message }) {
  const client = await getMongoClient();
  if (!client) return false;

  const databaseName = process.env.MONGODB_DB_NAME?.trim();
  const database = databaseName ? client.db(databaseName) : client.db();

  await database.collection("contact_messages").insertOne({
    name,
    email,
    message,
    createdAt: new Date(),
  });

  return true;
}
