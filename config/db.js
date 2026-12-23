import { MongoClient } from 'mongodb';

let database;

export async function connectToDatabase() {
  const connectionUrl = process.env.MONGODB_URI;
  const databaseName = process.env.DB_NAME;

  if (!connectionUrl || !databaseName) {
    throw new Error('MONGODB_URI and DB_NAME must be set in the .env file.');
  }

  const client = new MongoClient(connectionUrl);
  await client.connect();
  database = client.db(databaseName);

  return database;
}

export function getDatabase() {
  return database;
}

export function getServicesCollection() {
  if (!database) {
    throw new Error('Database is not connected.');
  }

  return database.collection('services');
}
