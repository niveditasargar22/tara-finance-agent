export function normalizeMerchant(
  merchant: string
): string {
  const m = merchant.toUpperCase();

  if (m.includes("SWIGGY"))
    return "SWIGGY";

  if (m.includes("ZOMATO"))
    return "ZOMATO";

  if (m.includes("AMAZON"))
    return "AMAZON";

  if (m.includes("AIR INDIA"))
    return "AIR INDIA";

  if (m.includes("STARBUCKS"))
    return "STARBUCKS";

  if (m.includes("ZEPTO"))
    return "ZEPTO";

  return m.trim();
}