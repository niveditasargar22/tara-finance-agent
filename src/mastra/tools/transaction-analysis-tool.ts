import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { db } from "../../db/connection";
import { logger } from "../../utils/logger";

export const transactionAnalysisTool = createTool({
  id: "transaction-analysis",

  description:
    "Analyze transactions, spending, categories, merchants and date ranges",

    inputSchema: z.object({
      action: z
        .enum([
          "summary",
          "top_categories",
          "top_merchants",
          "merchant_spend",
          "month_growth",
        ])
        .optional(),
    
      category: z.string().optional(),
      merchant: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }),
    
    outputSchema: z.any(),

    execute: async (input) => {
      const start = Date.now();
    logger.info(
      "transactionAnalysisTool started"
    );
    
    logger.info(
      "Input:",
      input
    );
try {
    const {
      category,
      merchant,
      startDate,
      endDate,
    } = input;
    
    const action =
      input?.action ?? "summary";

      if (action === "top_categories") {
        logger.info(
          "Table read: transactions"
        );
        const result = await db.query(`
          SELECT
            category,
            SUM(amount) AS total
          FROM transactions
          GROUP BY category
          ORDER BY total DESC
          LIMIT 10
        `);

        logger.info(
          "Rows returned:",
          result.rows.length
        );
        logger.info(
          "Top categories rows:",
          result.rows.length
        );
        logger.info(
          "Status: success"
        );
        return {
          success: true,
          currency: "INR",
          type: "top_categories",
          data: result.rows,
        };
      }

      if (action === "top_merchants") {
        logger.info(
          "Table read: transactions"
        );
        const result = await db.query(`
          SELECT
            merchant_normalized,
            SUM(amount) AS total
          FROM transactions
          GROUP BY merchant_normalized
          ORDER BY total DESC
          LIMIT 10
        `);
        logger.info(
          "Rows returned:",
          result.rows.length
        );

        logger.info(
          "Top merchants rows:",
          result.rows.length
        );
        logger.info(
          "Status: success"
        );

        return {
          success: true,
          currency: "INR",
          type: "top_merchants",
          data: result.rows,
        };
      }
       
      if (action === "merchant_spend") {

        if (!merchant) {

          logger.error(
            "Status: failed"
          );
        
          return {
            success: false,
            message: "Merchant name required",
          };
        }
      
        logger.info(
          "Table read: transactions"
        );
      
        const result = await db.query(
          `
          SELECT
            merchant_normalized,
            SUM(amount) AS total,
            COUNT(*) AS txn_count
          FROM transactions
          WHERE UPPER(merchant_normalized) = UPPER($1)
          GROUP BY merchant_normalized
          `,
          [merchant.toUpperCase()]
        );
      
        logger.info(
          "Rows returned:",
          result.rows.length
        );
      
        if (!result.rows.length) {
          logger.info(
            "Status: success"
          );
      
          return {
            success: true,
            currency: "INR",
            type: "merchant_spend",
            merchant,
            totalSpend: 0,
            transactionCount: 0,
          };
        }
      
        logger.info(
          "Status: success"
        );
      
        return {
          success: true,
          currency: "INR",
          type: "merchant_spend",
          merchant:
            result.rows[0].merchant_normalized,
          totalSpend: Number(
            result.rows[0].total
          ),
          transactionCount: Number(
            result.rows[0].txn_count
          ),
        };
      }
      if (action === "month_growth") {

        if (!category) {

          logger.error(
            "Status: failed"
          );
        
          return {
            success: false,
            message: "Category required",
          };
        }
        logger.info(
          "Table read: transactions"
        );
      
        const result = await db.query(
          `
          SELECT
            DATE_TRUNC('month', date) AS month,
            SUM(amount) AS total
          FROM transactions
          WHERE LOWER(category)=LOWER($1)
          GROUP BY month
          ORDER BY month
          `,
          [category]
        );
      
        logger.info(
          "Rows returned:",
          result.rows.length
        );
      
        const rows = result.rows;
      
        
        if (rows.length < 2) {
          logger.info("Status: success");
        
          return {
            success: true,
            currency: "INR",
            type: "month_growth",
            category,
            growthData: rows,
            growthPct: 0,
          };
        }
        const previous =
          Number(rows[rows.length - 2].total);
      
        const current =
          Number(rows[rows.length - 1].total);
      
        const growthPct =
          previous === 0
            ? 0
            : Number(
                (
                  ((current - previous) /
                    previous) *
                  100
                ).toFixed(2)
              );
      
        logger.info(
          "Status: success"
        );
      
        return {
          success: true,
          currency: "INR",
          type: "month_growth",
          category,
          previousMonthSpend: previous,
          currentMonthSpend: current,
          growthPct,
          growthData: rows,
        };
      
      }
      let query = `
        SELECT
          COALESCE(SUM(amount), 0) AS total,
          COUNT(*) AS count
        FROM transactions
        WHERE 1 = 1
        AND merchant_normalized NOT ILIKE '%TRANSFER%'
      `;
      
     
      const params: any[] = [];
      let i = 1;
      

      if (category) {
        query += ` AND LOWER(category) = LOWER($${i++})`;
        params.push(category);
      }

      if (merchant) {
        query += ` AND UPPER(merchant_normalized) = UPPER($${i++})`;
        params.push(merchant);
      }

      if (startDate) {
        query += ` AND date >= $${i++}`;
        params.push(startDate);
      }

      if (endDate) {
        query += ` AND date <= $${i++}`;
        params.push(endDate);
      }
      logger.info(
        "Table read: transactions"
      );
      
      const result = await db.query(
        query,
        params
      );
      logger.info(
        "Rows returned:",
        result.rows.length
      );
      logger.info(
        "Transaction summary generated"
      );
      
      logger.info(
        "Transaction count:",
        result.rows[0].count
      );
      logger.info(
        "Status: success"
      );
      return {
        success: true,
        currency: "INR",
        type: "spending_summary",
        totalSpend: Number(result.rows[0].total),
        transactionCount: Number(result.rows[0].count),
      };
      
      } catch (error) {

        logger.error(
          "Status: failed"
        );
        
        logger.error(
          "transactionAnalysisTool error:",
          error
        );
      
        return {
          success: false,
          message:
            "Transaction analysis failed",
        };
      
           } finally {

        logger.info(
          "Latency:",
          Date.now() - start,
          "ms"
        );

      }
    },
});