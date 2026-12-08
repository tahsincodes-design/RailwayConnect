import dotenv from "dotenv";
import { Pool } from "pg";
import 'dotenv'

dotenv.config();

if (!process.env.DB_PASSWORD) {
  throw new Error("DB_PASSWORD is missing in .env");
}

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

export const connectDB = async () => {
  const client = await pool.connect();

  try {
    console.log("PostgreSQL connected successfully!");
  } finally {
    client.release();
  }
};

pool.on("error", (error) => {
  console.error("PostgreSQL pool error:", error);
});

export default pool;