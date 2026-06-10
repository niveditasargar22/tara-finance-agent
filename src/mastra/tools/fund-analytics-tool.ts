import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { db } from "../../db/connection";
import { logger } from "../../utils/logger";

export const fundAnalyticsTool = createTool({
  id: "fundAnalyticsTool",

  description:
    "Calculate fund returns and rank funds using NAV history",

  inputSchema: z.object({
    fundName: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    action: z
      .enum([
        "fund_return",
        "rank_funds",
        "best_fund",
        "worst_fund",
      ])
      .default("rank_funds"),
  }),

  outputSchema: z.any(),

  execute: async (input) => {
    const start = Date.now();
    logger.info(
      "fundAnalyticsTool started"
    );

    logger.info(
      "Input:",
      input
    );

    const action =
  input.action ?? "rank_funds";

const fundName =
  input.fundName;

const startDate =
  input.startDate;

const endDate =
  input.endDate;

    logger.info(
      "Fund action:",
      action
    );

    try {

      if (action === "fund_return") {
        // Check fundName
        if (!fundName) {
          logger.error("Fund name required");
          logger.error("Status: failed");
          return { success: false, message: "Fund name required" };
        }
      
        // Check dates
        if (!startDate || !endDate) {
          logger.info(`No dates provided for fund: ${fundName}`);
          logger.info("Status: failed");
          return {
            success: false,
            message: `Cannot calculate return for ${fundName} because start date or end date is missing`,
          };
        }
      
        const result = await db.query(
          `SELECT f.name, start_nav.nav AS start_nav, end_nav.nav AS end_nav
           FROM funds f
           JOIN fund_navs start_nav ON start_nav.fund_id = f.id
           JOIN fund_navs end_nav ON end_nav.fund_id = f.id
           WHERE f.name ILIKE $1
             AND start_nav.nav_date = $2
             AND end_nav.nav_date = $3`,
          [`%${fundName}%`, startDate, endDate]
        );
      
        logger.info("Rows returned:", result.rows.length);
      
        if (!result.rows.length) {
          logger.info(`No data found for fund: ${fundName}`);
          logger.info("Status: failed");
          return {
            success: false,
            message: `No data found for fund: ${fundName}`,
          };
        }
      
        const row = result.rows[0];
        const returnPct = ((Number(row.end_nav) - Number(row.start_nav)) / Number(row.start_nav)) * 100;
      
        logger.info("Fund return calculated");
        logger.info("Status: success");
      
        return {
          success: true,
          type: "fund_return",
          fund: row.name,
          startNav: Number(row.start_nav),
          endNav: Number(row.end_nav),
          returnPercent: Number(returnPct.toFixed(2)),
        };
      } 
      
      logger.info(
        "Table read: fund_navs"
      );
      const result = await db.query(`
        SELECT
          f.name,

          ROUND(
            (
              (
                MAX(fn.nav) -
                MIN(fn.nav)
              )
              /
              MIN(fn.nav)
            ) * 100,
            2
          ) AS return_pct

        FROM funds f

        JOIN fund_navs fn
          ON fn.fund_id = f.id

        GROUP BY
          f.id,
          f.name

        ORDER BY return_pct DESC
      `);
      logger.info(
        "Rows returned:",
        result.rows.length
      );
      

      if (!result.rows.length) {
        logger.info(`No data found for fund: ${fundName}`);
        logger.info("Status: failed");
        return {
          success: false,
          message: `No data found for fund: ${fundName}`,
        };
      }

      if (action === "best_fund") {
        logger.info(
          "Best fund calculated"
        );
        logger.info(
          "Status: success"
        );
        return {
          success: true,
          type: "best_fund",
          fund: result.rows[0],
        };
      }

      if (action === "worst_fund") {
        logger.info(
          "Worst fund calculated"
        );
        logger.info(
          "Status: success"
        );

        return {
          success: true,
          type: "worst_fund",
          fund:
            result.rows[
              result.rows.length - 1
            ],
        };
      }
      logger.info(
        "Status: success"
      );

      return {
        success: true,
        type: "rank_funds",
        funds: result.rows,
      };
    } catch (error) {
      logger.error(
        "Status: failed"
      );
      
      logger.error(
        "fundAnalyticsTool error",
        error
      );
      return {
        success: false,
        message:
          "Fund analysis failed",
      };
    }
    finally {
      logger.info(
        "Latency:",
        Date.now() - start,
        "ms"
      );
    }
  },
});