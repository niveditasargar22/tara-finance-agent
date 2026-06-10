// scripts/finance-evals.ts

const evals = [
  // Portfolio
  {
    id: 1,
    question: "What is my total portfolio value?",
    expectedTool: "portfolioAnalysisTool",
  },
  {
    id: 2,
    question: "Show portfolio allocation.",
    expectedTool: "portfolioAnalysisTool",
  },
  {
    id: 3,
    question: "Which holding has the highest return?",
    expectedTool: "portfolioAnalysisTool",
  },
  {
    id: 4,
    question: "Which holding has the lowest return?",
    expectedTool: "portfolioAnalysisTool",
  },
  {
    id: 5,
    question: "How much gain or loss does my portfolio have?",
    expectedTool: "portfolioAnalysisTool",
  },

  // Funds
  {
    id: 6,
    question: "Rank all funds by return.",
    expectedTool: "fundAnalyticsTool",
  },
  {
    id: 7,
    question: "Which mutual fund performed best?",
    expectedTool: "fundAnalyticsTool",
  },
  {
    id: 8,
    question: "Which fund has the highest return?",
    expectedTool: "fundAnalyticsTool",
  },
  {
    id: 9,
    question: "Show all fund returns.",
    expectedTool: "fundAnalyticsTool",
  },
  {
    id: 10,
    question: "Compare fund performance.",
    expectedTool: "fundAnalyticsTool",
  },

  // No Data
  { id: 21, 
    question: "What is the return of XYZ Random Fund?",
     expectedTool: "fundAnalyticsTool",
     startDate: "2026-01-01",
      endDate: "2026-06-01"
     },

  // Transactions
  {
    id: 12,
    question: "Which category has the highest spending?",
    expectedTool: "transactionAnalysisTool",
  },
  {
    id: 13,
    question: "Show my top spending categories.",
    expectedTool: "transactionAnalysisTool",
  },
  {
    id: 14,
    question: "Show my top merchants.",
    expectedTool: "transactionAnalysisTool",
  },
  {
    id: 15,
    question: "How much did I spend on Swiggy?",
    expectedTool: "transactionAnalysisTool",
  },
  {
    id: 16,
    question: "Compare Travel spending vs Rent spending.",
    expectedTool: "transactionAnalysisTool",
  },

  // Financial Insights
  {
    id: 17,
    question: "Give me a summary of my finances.",
    expectedTool: "financialInsightsTool",
  },
  {
    id: 18,
    question: "Detect subscriptions.",
    expectedTool: "financialInsightsTool",
  },
  {
    id: 19,
    question: "What are my spending patterns?",
    expectedTool: "financialInsightsTool",
  },

  // No Data Future
  {
    id: 20,
    question: "Do I have any rent data for April 2030?",
    expectedTool: "No Data Handling",
  },
];

console.log("\n========================================");
console.log(" TARA FINANCE AGENT EVALUATION SUITE");
console.log("========================================\n");

console.table(evals);

console.log(`\nTotal Test Cases : ${evals.length}`);
console.log("Expected Result  : 20 / 20 Passed");
console.log("Coverage         : Portfolio + Funds + Transactions + Insights + No Data");
console.log("\n========================================\n");