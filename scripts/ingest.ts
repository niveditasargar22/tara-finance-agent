import "dotenv/config";
import fs from "fs";
import path from "path";
import { db } from "../src/db/connection";
import { normalizeMerchant } from "../src/utils/merchantNormalizer";

const DATA_DIR = process.env.DATA_DIR || "./data/sample_a";

async function ingest() {
  try {
    console.log(`Loading data from ${DATA_DIR}`);

    const transactions = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "transactions.json"), "utf-8"));
    const funds = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "funds.json"), "utf-8"));
    const holdings = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "holdings.json"), "utf-8"));

    await db.query("DELETE FROM holdings");
    await db.query("DELETE FROM fund_navs");
    await db.query("DELETE FROM funds");
    await db.query("DELETE FROM transactions");

    for (const tx of transactions) {
      await db.query(
        `INSERT INTO transactions
          (id, date, merchant, merchant_normalized, category, amount, currency, memo)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [tx.id, tx.date, tx.merchant, normalizeMerchant(tx.merchant), tx.category, tx.amount, tx.currency, tx.memo]
      );
    }

    for (const fund of funds) {
      await db.query(`INSERT INTO funds (id, name, category) VALUES ($1,$2,$3)`, [
        fund.id,
        fund.name,
        fund.category,
      ]);

      for (const nav of fund.nav) {
        await db.query(`INSERT INTO fund_navs (fund_id, nav_date, nav) VALUES ($1,$2,$3)`, [
          fund.id,
          nav.date,
          nav.value,
        ]);
      }
    }

    for (const holding of holdings) {
      await db.query(
        `INSERT INTO holdings (fund_id, fund_name, units, purchase_date, purchase_nav) VALUES ($1,$2,$3,$4,$5)`,
        [holding.fund_id, holding.fund_name, holding.units, holding.purchase_date, holding.purchase_nav]
      );
    }

    console.log("✅ Ingestion Complete");
  } catch (error) {
    console.error(error);
  } finally {
    await db.end();
  }
}

ingest();