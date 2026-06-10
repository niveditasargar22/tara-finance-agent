import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { db } from "../../db/connection";
import { logger } from "../../utils/logger";

export const portfolioAnalysisTool = createTool({
  id: "portfolioAnalysisTool",

  description:
    "Analyze holdings, portfolio value, allocation, gain/loss and returns",

    inputSchema: z.object({
      action: z
        .enum([
          "portfolio_summary",
          "best_holding",
          "worst_holding",
          "allocation",
          "holding_return",
        ])
        .default("portfolio_summary"),
    
      fundName: z.string().optional(),
    }),

  outputSchema: z.any(),

  execute: async (input) => {
    const start = Date.now();
    logger.info(
      "portfolioAnalysisTool started"
    );

    logger.info(
      "Input:",
      input
    );

    const action =
  input.action ??
  "portfolio_summary";

const fundName =
  input.fundName;

    logger.info(
      "Portfolio action:",
      action
    );

    try {
      logger.info(
        "Table read: fund_navs"
      );
      const latestNavs = await db.query(`
        SELECT DISTINCT ON (fund_id)
          fund_id,
          nav
        FROM fund_navs
        ORDER BY fund_id, nav_date DESC
      `);
      logger.info(
        "Rows returned:",
        latestNavs.rows.length
      );

      logger.info(
        "NAV rows:",
        latestNavs.rows.length
      );

      const navMap = new Map<string, number>();

      latestNavs.rows.forEach((row) => {
        navMap.set(
          String(row.fund_id),
          Number(row.nav)
        );
      });
      logger.info(
        "Table read: holdings"
      );


      const holdings = await db.query(`
        SELECT
          fund_id,
          fund_name,
          units,
          purchase_nav
        FROM holdings
      `);

      logger.info(
        "Rows returned:",
        holdings.rows.length
      );
      logger.info(
        "Holdings loaded successfully"
      );
      logger.info(
        "Holdings rows:",
        holdings.rows.length
      );

      if (holdings.rows.length === 0) {

        logger.error(
          "Status: failed"
        );
      
        return {
          success: false,
          message: "No holdings found",
        };
      }

      const enriched = holdings.rows.map(
        
        (holding) => {
          const currentNav =
            navMap.get(
              String(holding.fund_id)
            ) || 0;

          const invested =
            Number(holding.units) *
            Number(holding.purchase_nav);

          const currentValue =
            Number(holding.units) *
            currentNav;

          const gainLoss =
            currentValue - invested;

          const returnPct =
            invested === 0
              ? 0
              : (gainLoss / invested) * 100;

          return {
            fund: holding.fund_name,
            invested,
            currentValue,
            gainLoss,
            returnPct,
          };
        }
      );
      if (
        action === "holding_return" &&
        !fundName
      ) {
        logger.error(
          "Status: failed"
        );
      
        return {
          success: false,
          message: "Fund name required",
        };
      }
      if (
        action === "holding_return" &&
        fundName
      ) {
        const fund = enriched.find(
          (h) =>
            h.fund
              .toLowerCase()
              .includes(
                fundName.toLowerCase()
              )
        );
      
        if (!fund) {

          logger.error(
            "Status: failed"
          );
        
          return {
            success: false,
            message: "Fund not found",
          };
        }
      
        logger.info(
          "Holding return calculated",
          fundName
        );
        logger.info(
          "Status: success"
        );
      
        return {
          success: true,
          fund: fund.fund,
          invested: fund.invested,
          currentValue: fund.currentValue,
          gainLoss: fund.gainLoss,
          returnPct: Number(
            fund.returnPct.toFixed(2)
          ),
        };
      }

      if (action === "best_holding") {
        const best = [...enriched].sort(
          (a, b) =>
            b.returnPct - a.returnPct
        );

        logger.info(
          "Best holding calculated"
        );
        logger.info(
          "Status: success"
        );
        return {
          success: true,
          holding: best[0],
        };
      }

      if (action === "worst_holding") {
        const worst = [...enriched].sort(
          (a, b) =>
            a.returnPct - b.returnPct
        );

        logger.info(
          "Worst holding calculated"
        );
        logger.info(
          "Status: success"
        );
        return {
          success: true,
          holding: worst[0],
        };
      }

      if (action === "allocation") {
        const totalValue =
          enriched.reduce(
            (sum, item) =>
              sum + item.currentValue,
            0
          );

        logger.info(
          "Portfolio allocation calculated"
        );
        logger.info(
          "Status: success"
        );
        return {
          success: true,
          allocation: enriched.map(
            (item) => ({
              fund: item.fund,
              allocationPct:
                totalValue === 0
                  ? 0
                  : Number(
                      (
                        (item.currentValue /
                          totalValue) *
                        100
                      ).toFixed(2)
                    ),
            })
          ),
        };
      }

      const totalInvested =
        enriched.reduce(
          (sum, item) =>
            sum + item.invested,
          0
        );

      const totalCurrentValue =
        enriched.reduce(
          (sum, item) =>
            sum + item.currentValue,
          0
        );

      const totalGainLoss =
        totalCurrentValue -
        totalInvested;

      const returnPct =
        totalInvested === 0
          ? 0
          : Number(
              (
                (totalGainLoss /
                  totalInvested) *
                100
              ).toFixed(2)
            );

      logger.info(
        "Portfolio summary generated"
      );
      logger.info(
        "Status: success"
      );
      return {
        success: true,
        totalInvested,
        totalCurrentValue,
        totalGainLoss,
        returnPct,
        holdings: enriched,
      };
    } catch (error) {
      logger.error(
        "portfolioAnalysisTool error",
        error
      );
      logger.error(
        "Status: failed"
      );
      return {
        success: false,
        message:
          "Portfolio analysis failed",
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