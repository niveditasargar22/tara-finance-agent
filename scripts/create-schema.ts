import "dotenv/config";
import { db } from "../src/db/connection";

async function createSchema() {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        date DATE NOT NULL,
        merchant TEXT NOT NULL,
        merchant_normalized TEXT,
        category TEXT,
        amount NUMERIC(12,2) NOT NULL,
        currency TEXT NOT NULL,
        memo TEXT
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS funds (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS fund_navs (
        id SERIAL PRIMARY KEY,
        fund_id TEXT REFERENCES funds(id),
        nav_date DATE NOT NULL,
        nav NUMERIC(12,4) NOT NULL
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS holdings (
        id SERIAL PRIMARY KEY,
        fund_id TEXT REFERENCES funds(id),
        fund_name TEXT NOT NULL,
        units NUMERIC(12,4) NOT NULL,
        purchase_date DATE NOT NULL,
        purchase_nav NUMERIC(12,4) NOT NULL
      );
    `);

    console.log("✅ Schema Created");
  } catch (error) {
    console.error("❌ Schema Creation Failed");
    console.error(error);
  } finally {
    await db.end();
  }
}

createSchema();