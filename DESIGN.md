# DESIGN DOCUMENT

## Architecture

The system follows a tool-based AI agent architecture.

User Query
↓
Tara Agent
↓
Tool Selection
↓
PostgreSQL
↓
Tool Response
↓
LLM Generated Answer

## Agent Design

The Tara Agent acts as an orchestrator.

Responsibilities:

* Understand user intent
* Select the appropriate tool
* Retrieve structured data
* Generate grounded responses

The agent is instructed to never invent financial data and only use tool outputs.

## Database Design

### transactions

Stores spending activity.

Key fields:

* amount
* category
* merchant_normalized
* date

### holdings

Stores portfolio holdings.

Key fields:

* fund_id
* units
* purchase_nav

### funds

Master table for mutual funds.

### fund_navs

Stores historical NAV data.

Used for:

* Fund ranking
* Return calculations
* Portfolio valuation

## Portfolio Calculation

Invested Amount

units × purchase_nav

Current Value

units × latest_nav

Gain/Loss

current_value − invested_amount

Return %

(gain_loss / invested_amount) × 100

## Fund Ranking

Fund return is calculated as:

(MAX(nav) − MIN(nav))
÷ MIN(nav)
× 100

Funds are sorted in descending order.

## Merchant Normalization

Merchant names often appear with multiple formats.

Examples:

* NETFLIX
* NETFLIX.COM

Normalization groups similar merchants together to improve reporting accuracy.

## Subscription Detection

Subscriptions are detected by:

* Grouping by merchant
* Counting recurring transactions
* Identifying merchants with frequent activity

## Grounding Strategy

The agent never fabricates financial information.

All responses originate from:

* PostgreSQL queries
* Tool outputs

## Observability

Mastra Traces are used for:

* Tool execution monitoring
* Request tracing
* Debugging
* Performance analysis

## Limitations

* Subscription detection is heuristic based
* Fund return calculation uses available NAV history
* No real-time market integration

## Future Improvements

* Real-time NAV updates
* Portfolio recommendations
* Risk analysis
* Investment forecasting
* Budget planning
