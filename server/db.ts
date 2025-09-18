import { Client, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const client = new Client({ connectionString: process.env.DATABASE_URL });

// Initialize the client connection
(async () => {
  try {
    await client.connect();
  } catch (error) {
    console.error('Failed to connect to database:', error);
    throw error;
  }
})();

export const db = drizzle({ client, schema });
