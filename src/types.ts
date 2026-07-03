export interface StoreRecord {
  store_id: string;
  store_name: string;
  region: string;
  city: string;
  store_format: string;
}

export interface SalesRecord {
  week_start_date: string;
  store_id: string;
  product_category: string;
  gross_sales: number;
  discount_amount: number;
  net_sales: number;
  sales_target: number;
  transactions: number;
  footfall: number;
  units_sold: number;
  inventory_on_hand: number;
  stockouts: number; // e.g. count of stockout events in the week
  returns_amount: number;
  customer_rating: number;
  marketing_spend: number;
}

export interface DashboardFilters {
  weeks: string[];
  regions: string[];
  stores: string[];
  cities: string[];
  storeFormats: string[];
  productCategories: string[];
}

export interface ActiveFilters {
  week: string; // 'All' or specific
  region: string; // 'All' or specific
  store: string; // 'All' or specific
  city: string; // 'All' or specific
  storeFormat: string; // 'All' or specific
  productCategory: string; // 'All' or specific
}

export interface KPICards {
  grossSales: number;
  netSales: number;
  targetSales: number;
  targetAchievement: number; // netSales / targetSales * 100
  atv: number; // netSales / transactions
  returnRate: number; // returns_amount / net_sales * 100
  discountRate: number; // discount_amount / gross_sales * 100
  conversionRate: number; // transactions / footfall * 100
  stockoutCount: number; // records where stockouts > 0
  avgInventory: number;
  unitsSold: number;
  avgCustomerRating: number;
  totalMarketingSpend: number;
}

export interface WeeklyTrendData {
  week: string;
  netSales: number;
  targetSales: number;
}

export interface RegionPerformanceData {
  name: string;
  netSales: number;
  targetSales: number;
  targetAchievement: number;
  returnRate: number;
}

export interface CategoryPerformanceData {
  name: string;
  netSales: number;
  unitsSold: number;
  returnRate: number;
  discountRate: number;
}

export interface StorePerformanceData {
  id: string;
  name: string;
  city: string;
  region: string;
  format: string;
  netSales: number;
  targetSales: number;
  targetAchievement: number;
  returnRate: number;
  returnAmount: number;
  transactions: number;
  footfall: number;
  customerRating: number;
  marketingSpend: number;
}
