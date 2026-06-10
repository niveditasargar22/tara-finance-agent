import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { db } from "../../db/connection";
import { logger } from "../../utils/logger";

export const financialInsightsTool = createTool({
  id: "financialInsightsTool",

  description:
    "Generate financial insights, summaries, subscriptions and anomalies",

  inputSchema: z.object({
    action: z
      .enum([
        "summary",
        "top_categories",
        "top_merchants",
        "subscriptions",
      ])
      .default("summary"),
  }),

  outputSchema: z.any(),

  execute: async (input) => {
    const start = Date.now();
    logger.info("financialInsightsTool started");
    logger.info("Input:", input);

    const action = input?.action ?? "summary";
    logger.info("Financial action:", action);

    try {
      if (action === "top_categories") {
        const result = await db.query(`
          SELECT category, SUM(amount) AS total
          FROM transactions
          GROUP BY category
          ORDER BY total DESC
          LIMIT 10
        `);
        logger.info("Rows returned:", result.rows.length);
        logger.info("Status: success");
        return {
          success: true,
          type: "top_categories",
          categories: result.rows,
        };
      }

      if (action === "top_merchants") {
        const result = await db.query(`
          SELECT merchant_normalized, SUM(amount) AS total
          FROM transactions
          GROUP BY merchant_normalized
          ORDER BY total DESC
          LIMIT 10
        `);
        logger.info("Rows returned:", result.rows.length);
        logger.info("Status: success");
        return {
          success: true,
          type: "top_merchants",
          merchants: result.rows,
        };
      }

      if (action === "subscriptions") {
        const result = await db.query(`
          SELECT merchant_normalized, COUNT(*) AS txn_count, AVG(amount) AS avg_amount
          FROM transactions
          GROUP BY merchant_normalized
          HAVING COUNT(*) >= 3
          ORDER BY COUNT(*) DESC
        `);
        logger.info("Rows returned:", result.rows.length);
        logger.info("Status: success");
        return {
          success: true,
          type: "subscriptions",
          subscriptions: result.rows,
        };
      }

      // summary
      const totalSpend = await db.query(`
        SELECT COALESCE(SUM(amount),0) AS total
        FROM transactions
      `);
      logger.info("Rows returned for totalSpend:", totalSpend.rows.length);

      const categories = await db.query(`
        SELECT category, SUM(amount) AS total
        FROM transactions
        GROUP BY category
        ORDER BY total DESC
        LIMIT 5
      `);
      logger.info("Rows returned for categories:", categories.rows.length);

      const merchants = await db.query(`
        SELECT merchant_normalized, SUM(amount) AS total
        FROM transactions
        GROUP BY merchant_normalized
        ORDER BY total DESC
        LIMIT 5
      `);
      logger.info("Rows returned for merchants:", merchants.rows.length);

      logger.info("Financial summary generated");
      logger.info("Status: success");

      return {
        success: true,
        type: "summary",
        totalSpend: Number(totalSpend.rows[0].total),
        topCategories: categories.rows,
        topMerchants: merchants.rows,
      };
    } catch (error) {
      logger.error("financialInsightsTool error:", error);
      logger.error("Status: failed");
      return { success: false, message: "Financial insights failed" };
    } finally {
      logger.info("Latency:", Date.now() - start, "ms");
    }
  },
});