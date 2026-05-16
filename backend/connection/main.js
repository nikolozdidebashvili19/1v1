const { MongoClient } = require("mongodb");
require("dotenv").config();

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || "coding-arena";

let client;
let db;
let connectionPromise;

async function connectDB() {
  if (db) {
    return db;
  }

  if (!uri) {
    throw new Error("Missing MONGODB_URI. Add it to backend/.env.");
  }

  if (!connectionPromise) {
    connectionPromise = (async () => {
      client = new MongoClient(uri);
      await client.connect();
      db = client.db(dbName);
      await db.command({ ping: 1 });

      console.log(`Connected to MongoDB database "${dbName}"`);
      return db;
    })().catch((error) => {
      connectionPromise = undefined;
      throw error;
    });
  }

  return connectionPromise;
}

function getDB() {
  if (!db) {
    throw new Error("Database is not connected yet.");
  }

  return db;
}

module.exports = {
  connectDB,
  getDB,
};
