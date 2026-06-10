# Tara Finance Research Agent

## Overview

Tara Finance Research Agent is an AI-powered financial analytics system built using Mastra, PostgreSQL, TypeScript, and Groq LLM.

The agent answers natural language financial questions by routing requests to specialized financial analysis tools.

The system supports:

* Transaction Analysis
* Portfolio Analysis
* Fund Analytics
* Financial Insights
* No-Data Handling
* Structured Logging
* PostgreSQL Storage
* Agent-Based Tool Selection

---

## Architecture

User Query
↓
Tara Agent
↓
Tool Selection
├── transactionAnalysisTool
├── portfolioAnalysisTool
├── fundAnalyticsTool
└── financialInsightsTool
↓
PostgreSQL
↓
Response

---

## Tech Stack

* TypeScript
* Node.js
* Mastra Framework
* PostgreSQL
* Groq LLM
* Express.js

---

## Database Tables

### transactions

Stores transaction history.

Fields:

* id
* date
* merchant
* merchant_normalized
* category
* amount
* currency
* memo

### funds

Stores mutual fund metadata.

Fields:

* id
* name
* category

### fund_navs

Stores NAV history.

Fields:

* id
* fund_id
* nav_date
* nav

### holdings

Stores portfolio holdings.

Fields:

* id
* fund_id
* fund_name
* units
* purchase_date
* purchase_nav

---

## Tools

### transactionAnalysisTool

Features:

* Spending Summary
* Top Categories
* Top Merchants
* Merchant Spend
* Monthly Growth

Example:

How much did I spend on Swiggy?

---

### portfolioAnalysisTool

Features:

* Portfolio Summary
* Allocation Analysis
* Best Holding
* Worst Holding
* Holding Returns

Example:

What is my portfolio value?

---

### fundAnalyticsTool

Features:

* Fund Returns
* Fund Ranking
* Best Fund
* Worst Fund
* No Data Handling

Example:

Which fund performed best?

---

### financialInsightsTool

Features:

* Financial Summary
* Spending Patterns
* Subscription Detection
* Top Merchants
* Top Categories

Example:

Detect subscriptions.

---

## Logging

Every tool captures:

* Start Time
* Input
* Database Access
* Rows Returned
* Success Status
* Failure Status
* Latency

Example:

[INFO] transactionAnalysisTool started

[INFO] Table read: transactions

[INFO] Rows returned: 10

[INFO] Status: success

[INFO] Latency: 52 ms

---

## Error Handling

Examples:

* Missing Fund Name
* Missing Dates
* Merchant Not Found
* Fund Not Found
* Empty Dataset

The agent never invents data.

---

## Evaluation Suite

20 evaluation scenarios cover:

* Portfolio Analytics
* Fund Analytics
* Transaction Analytics
* Financial Insights
* No Data Handling

Coverage:

20 / 20 Test Cases

---

## Running The Project

Install dependencies:

npm install

Start Mastra:

npm run dev

Start API:

npm run api

Run Evaluation Suite:

npx tsx scripts/finance-evals.ts

---

## Example Questions

How much did I spend on Swiggy?

Show my top spending categories.

What is my total portfolio value?

Which holding has the highest return?

Which fund performed best?

Detect subscriptions.

Give me a summary of my finances.

What is the return of ABC Nonexistent Fund?

---
## Future Improvements

Potential enhancements for production deployment:

- Async database processing for large-scale datasets
- Background job processing for ingestion workflows
- Authentication and user management
- Multi-user portfolio support
- Caching layer using Redis
- Advanced portfolio benchmarking
- Real-time market data integration
- Time-series analytics dashboards
- Memory-enabled conversational finance assistant
- Automated evaluation pipeline and CI/CD integration

## Key Engineering Features

- AI Agent Tool Routing
- PostgreSQL Analytics Engine
- Structured Logging
- Error Handling
- No Data Handling
- Evaluation Framework
- REST API Integration
- Data Ingestion Pipeline

## Screenshots

Screenshots of queries, logs, and agent responses are available in the `screenshots/` folder for proof of functionality.
## Live Deployment

Deployment URL:

https://tara-finance-agent-mwxd.onrender.com

Health Check:

https://tara-finance-agent-mwxd.onrender.com/health

List Agent:

https://tara-finance-agent-mwxd.onrender.com/api/agents

### Live Deployment Screenshot

![Live Deployment](screenshots/13-live-deployment.png)

Example Agent Request:

POST

https://tara-finance-agent-mwxd.onrender.com/api/agents/tara-agent/generate

Body:

{
  "messages": [
    {
      "role": "user",
      "content": "What is my total portfolio value?"
    }
  ]
}

## Author

Nivedita Sargar

Backend Engineering Assignment Submission
