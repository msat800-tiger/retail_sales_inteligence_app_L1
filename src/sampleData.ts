import { StoreRecord, SalesRecord } from "./types";

// Realistic Stores aligned with store_master.xlsx
export const SAMPLE_STORES: StoreRecord[] = [
  { store_id: "ST-001", store_name: "Delhi Retail Hub", region: "North", city: "Delhi", store_format: "High Street" },
  { store_id: "ST-002", store_name: "Jaipur Retail Hub", region: "North", city: "Jaipur", store_format: "Neighborhood" },
  { store_id: "ST-003", store_name: "Lucknow Retail Hub", region: "North", city: "Lucknow", store_format: "Outlet" },
  { store_id: "ST-004", store_name: "Mumbai Flagship Hub", region: "West", city: "Mumbai", store_format: "High Street" },
  { store_id: "ST-005", store_name: "Pune Retail Center", region: "West", city: "Pune", store_format: "Neighborhood" },
  { store_id: "ST-006", store_name: "Bengaluru High Street", region: "South", city: "Bengaluru", store_format: "High Street" },
  { store_id: "ST-007", store_name: "Chennai Neighborhood Store", region: "South", city: "Chennai", store_format: "Neighborhood" },
  { store_id: "ST-008", store_name: "Hyderabad Outlet Mall", region: "South", city: "Hyderabad", store_format: "Outlet" },
  { store_id: "ST-009", store_name: "Kolkata High Street", region: "East", city: "Kolkata", store_format: "High Street" },
  { store_id: "ST-010", store_name: "Patna Neighborhood", region: "East", city: "Patna", store_format: "Neighborhood" },
];

const CATEGORIES = ["Grocery", "Apparel", "Electronics"];

const WEEKS = [
  "05-01-2026",
  "12-01-2026",
  "19-01-2026",
  "26-01-2026",
  "02-02-2026",
  "09-02-2026",
  "16-02-2026",
  "23-02-2026",
  "02-03-2026",
  "09-03-2026",
  "16-03-2026",
  "23-03-2026"
];

// Deterministic sales generation to create exactly 360 rows (10 stores * 3 categories * 12 weeks)
export function generateSampleWeeklySales(): SalesRecord[] {
  const sales: SalesRecord[] = [];

  for (const store of SAMPLE_STORES) {
    // Generate a unique seed for each store to have diverse data
    const storeSeed = store.store_id.split("-").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    const formatMultiplier = store.store_format === "High Street" ? 1.4 : store.store_format === "Outlet" ? 1.1 : 0.8;
    const regionMultiplier = store.region === "North" ? 1.25 : store.region === "West" ? 1.15 : store.region === "South" ? 0.95 : 1.0;
    const baseMultiplier = formatMultiplier * regionMultiplier;

    for (const category of CATEGORIES) {
      let categoryBaseSales = 15000;
      let categoryAvgReturn = 0.04;
      let categoryAvgDiscount = 0.08;

      if (category === "Apparel") {
        categoryBaseSales = 22000;
        categoryAvgReturn = 0.15; // High return rate
        categoryAvgDiscount = 0.12;
      } else if (category === "Electronics") {
        categoryBaseSales = 35000;
        categoryAvgReturn = 0.08;
        categoryAvgDiscount = 0.05;
      } else if (category === "Grocery") {
        categoryBaseSales = 18000;
        categoryAvgReturn = 0.02; // Very low returns
        categoryAvgDiscount = 0.04;
      }

      for (let w = 0; w < WEEKS.length; w++) {
        const week_start_date = WEEKS[w];
        
        let seasonalFactor = 1.0;
        if (w >= 4 && w <= 7) seasonalFactor = 1.15; // February boost
        if (w < 2) seasonalFactor = 0.9;

        // Generate pseudorandom but deterministic noise
        const noise = Math.sin(storeSeed * 0.7 + CATEGORIES.indexOf(category) * 1.3 + w * 2.1) * 0.12 + 1.0;
        
        const gross_sales = Math.round(categoryBaseSales * baseMultiplier * seasonalFactor * noise * 100) / 100;
        const discountRate = categoryAvgDiscount + (Math.cos(storeSeed + w) * 0.02);
        const discount_amount = Math.round(gross_sales * Math.max(0.01, discountRate) * 100) / 100;
        const net_sales = Math.round((gross_sales - discount_amount) * 100) / 100;
        
        // Target sales with slight variance
        const sales_target = Math.round(categoryBaseSales * baseMultiplier * seasonalFactor * 1.08 * 100) / 100;
        
        // Realistic footfall & transactions
        const avgItemPrice = category === "Electronics" ? 220 : category === "Apparel" ? 55 : 15;
        const transactions = Math.round(net_sales / (avgItemPrice * (0.95 + Math.sin(w) * 0.04)));
        const footfall = Math.round(transactions / (0.18 + (Math.sin(storeSeed * w) * 0.03))); // ~15-22% conversion
        
        // Returns
        const actualReturnRate = Math.max(0.005, categoryAvgReturn + (Math.sin(storeSeed + w * 1.6) * 0.02));
        const returns_amount = Math.round(net_sales * actualReturnRate * 100) / 100;
        const units_sold = Math.round(net_sales / avgItemPrice);

        // Inventory fields matching Excel
        const baseInventory = category === "Grocery" ? 1200 : category === "Apparel" ? 400 : 250;
        const inventory_on_hand = Math.round(baseInventory * (0.25 + Math.abs(Math.sin(storeSeed + w * 0.7)) * 0.8));
        
        // Stockout count
        const stockouts = inventory_on_hand < (baseInventory * 0.3) ? Math.floor(Math.random() * 3) : 0;

        // New fields
        const customer_rating = Math.round((3.8 + Math.abs(Math.cos(storeSeed * 0.5 + w * 0.3)) * 1.2) * 10) / 10;
        const marketing_spend = Math.round((1200 + Math.sin(w * 0.9) * 400 + (storeSeed % 5) * 150) * 100) / 100;

        sales.push({
          week_start_date,
          store_id: store.store_id,
          product_category: category,
          gross_sales,
          discount_amount,
          net_sales,
          sales_target,
          transactions,
          footfall,
          units_sold,
          inventory_on_hand,
          stockouts,
          returns_amount,
          customer_rating: Math.min(5, Math.max(1, customer_rating)),
          marketing_spend
        });
      }
    }
  }

  return sales;
}
