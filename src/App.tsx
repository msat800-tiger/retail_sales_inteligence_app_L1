import React, { useState, useMemo } from "react";
import { motion } from "motion/react";
import { StoreRecord, SalesRecord, ActiveFilters, DashboardFilters, KPICards, WeeklyTrendData, RegionPerformanceData, CategoryPerformanceData, StorePerformanceData } from "./types";
import { SAMPLE_STORES, generateSampleWeeklySales } from "./sampleData";
import { MetricCard } from "./components/MetricCard";
import { Charts } from "./components/Charts";
import { FilterBar } from "./components/FilterBar";
import { UploadModal } from "./components/UploadModal";
import { ConsultingBriefing } from "./components/ConsultingBriefing";
import { PredictiveSimulator } from "./components/PredictiveSimulator";
import { OperationalInsightsSummary } from "./components/OperationalInsightsSummary";
import { 
  Building2, 
  DollarSign, 
  Target, 
  ShoppingCart, 
  Undo2, 
  Percent, 
  ArrowUpRight, 
  Users, 
  AlertTriangle, 
  FileSpreadsheet,
  Download,
  Share2,
  Check,
  RefreshCw,
  Info,
  Star,
  Megaphone
} from "lucide-react";

export default function App() {
  // Datasets State
  const [stores, setStores] = useState<StoreRecord[]>(SAMPLE_STORES);
  const [sales, setSales] = useState<SalesRecord[]>(() => generateSampleWeeklySales());
  const [dataSource, setDataSource] = useState<string>("Global Retail Case Demo (Pre-loaded)");
  
  // Share indicator
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Active Filters State
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>({
    week: "All",
    region: "All",
    store: "All",
    city: "All",
    storeFormat: "All",
    productCategory: "All",
  });

  // Unique values for Filter Dropdowns
  const dropdownFilters = useMemo<DashboardFilters>(() => {
    const storeIdsWithFilteredSales = sales.map(s => s.store_id);
    const validStores = stores.filter(s => storeIdsWithFilteredSales.includes(s.store_id));

    const weeks = Array.from(new Set(sales.map((s) => s.week_start_date))).sort();
    const regions = Array.from(new Set(validStores.map((s) => s.region))).sort();
    const formats = Array.from(new Set(validStores.map((s) => s.store_format))).sort();
    const cities = Array.from(new Set(validStores.map((s) => s.city))).sort();
    const storeNames = Array.from(new Set(validStores.map((s) => s.store_name))).sort();
    const categories = Array.from(new Set(sales.map((s) => s.product_category))).sort();

    return {
      weeks,
      regions,
      stores: storeNames,
      cities,
      storeFormats: formats,
      productCategories: categories,
    };
  }, [stores, sales]);

  // Handle individual filter updates
  const handleFilterChange = (key: keyof ActiveFilters, value: string) => {
    setActiveFilters((prev) => {
      const updated = { ...prev, [key]: value };
      
      // Cascading logic to reset dependent filters when parent filters change
      if (key === "region" && value !== "All") {
        // Reset store and city if they don't belong to the newly selected region
        const regionalStores = stores.filter(s => s.region === value);
        const regionalStoreNames = regionalStores.map(s => s.store_name);
        const regionalCities = regionalStores.map(s => s.city);

        if (prev.store !== "All" && !regionalStoreNames.includes(prev.store)) {
          updated.store = "All";
        }
        if (prev.city !== "All" && !regionalCities.includes(prev.city)) {
          updated.city = "All";
        }
      }

      if (key === "city" && value !== "All") {
        // Reset store if it is not in the selected city
        const cityStores = stores.filter(s => s.city === value);
        const cityStoreNames = cityStores.map(s => s.store_name);

        if (prev.store !== "All" && !cityStoreNames.includes(prev.store)) {
          updated.store = "All";
        }
        // Sync region with city
        const matchedStore = stores.find(s => s.city === value);
        if (matchedStore) {
          updated.region = matchedStore.region;
        }
      }

      if (key === "store" && value !== "All") {
        // Sync region and city with selected store
        const matchedStore = stores.find(s => s.store_name === value);
        if (matchedStore) {
          updated.region = matchedStore.region;
          updated.city = matchedStore.city;
          updated.storeFormat = matchedStore.store_format;
        }
      }

      return updated;
    });
  };

  const handleResetFilters = () => {
    setActiveFilters({
      week: "All",
      region: "All",
      store: "All",
      city: "All",
      storeFormat: "All",
      productCategory: "All",
    });
  };

  const handleLoadCustomData = (newStores: StoreRecord[], newSales: SalesRecord[], sourceName: string) => {
    setStores(newStores);
    setSales(newSales);
    setDataSource(sourceName);
    handleResetFilters();
  };

  const handleLoadDemoData = () => {
    setStores(SAMPLE_STORES);
    setSales(generateSampleWeeklySales());
    setDataSource("Global Retail Case Demo (Pre-loaded)");
    handleResetFilters();
  };

  // Filtered dataset selector
  const filteredSalesRecords = useMemo(() => {
    return sales.filter((record) => {
      // Find matching store
      const storeRef = stores.find((s) => s.store_id === record.store_id);
      if (!storeRef) return false;

      // Filter matches
      if (activeFilters.week !== "All" && record.week_start_date !== activeFilters.week) return false;
      if (activeFilters.productCategory !== "All" && record.product_category !== activeFilters.productCategory) return false;
      
      if (activeFilters.region !== "All" && storeRef.region !== activeFilters.region) return false;
      if (activeFilters.city !== "All" && storeRef.city !== activeFilters.city) return false;
      if (activeFilters.store !== "All" && storeRef.store_name !== activeFilters.store) return false;
      if (activeFilters.storeFormat !== "All" && storeRef.store_format !== activeFilters.storeFormat) return false;

      return true;
    });
  }, [sales, stores, activeFilters]);

  // Aggregate high-level KPIs based on filtered rows
  const aggregatedKPIs = useMemo<KPICards>(() => {
    let grossSales = 0;
    let netSales = 0;
    let targetSales = 0;
    let transactions = 0;
    let footfall = 0;
    let returnsAmount = 0;
    let discountAmount = 0;
    let stockoutCount = 0;
    let inventorySum = 0;
    let unitsSold = 0;
    let ratingSum = 0;
    let ratingCount = 0;
    let marketingSum = 0;

    for (const row of filteredSalesRecords) {
      grossSales += row.gross_sales;
      netSales += row.net_sales;
      targetSales += row.sales_target;
      transactions += row.transactions;
      footfall += row.footfall;
      returnsAmount += row.returns_amount;
      discountAmount += row.discount_amount;
      if (row.stockouts > 0) stockoutCount += 1;
      inventorySum += row.inventory_on_hand;
      unitsSold += row.units_sold;
      if (row.customer_rating) {
        ratingSum += row.customer_rating;
        ratingCount += 1;
      }
      marketingSum += row.marketing_spend || 0;
    }

    return {
      grossSales,
      netSales,
      targetSales,
      targetAchievement: targetSales ? (netSales / targetSales) * 100 : 0,
      atv: transactions ? netSales / transactions : 0,
      returnRate: netSales ? (returnsAmount / netSales) * 100 : 0,
      discountRate: grossSales ? (discountAmount / grossSales) * 100 : 0,
      conversionRate: footfall ? (transactions / footfall) * 100 : 0,
      stockoutCount,
      avgInventory: filteredSalesRecords.length ? inventorySum / filteredSalesRecords.length : 0,
      unitsSold,
      avgCustomerRating: ratingCount ? ratingSum / ratingCount : 0,
      totalMarketingSpend: marketingSum,
    };
  }, [filteredSalesRecords]);

  // Grouped Visualizer Arrays (processed deterministically)
  const chartsData = useMemo(() => {
    // 1. Weekly Trend
    const weeklyMap: Record<string, { week: string; netSales: number; targetSales: number }> = {};
    // 2. Regional Performance
    const regionMap: Record<string, { name: string; netSales: number; targetSales: number; returnAmount: number }> = {};
    // 3. Category Performance
    const categoryMap: Record<string, { name: string; netSales: number; grossSales: number; discountAmount: number; returnAmount: number; unitsSold: number }> = {};
    // 4. Store Performance
    const storeMap: Record<string, { id: string; name: string; city: string; region: string; format: string; netSales: number; targetSales: number; returnAmount: number; transactions: number; footfall: number; ratingSum: number; ratingCount: number; marketingSpend: number }> = {};
    
    // 5. Critical Inventory Alerts
    const criticalList: { storeName: string; category: string; stock: number; reorder: number }[] = [];

    for (const row of filteredSalesRecords) {
      const storeRef = stores.find(s => s.store_id === row.store_id);
      if (!storeRef) continue;

      // Weekly Trend Accumulation
      if (!weeklyMap[row.week_start_date]) {
        weeklyMap[row.week_start_date] = { week: row.week_start_date, netSales: 0, targetSales: 0 };
      }
      weeklyMap[row.week_start_date].netSales += row.net_sales;
      weeklyMap[row.week_start_date].targetSales += row.sales_target;

      // Regional Performance Accumulation
      if (!regionMap[storeRef.region]) {
        regionMap[storeRef.region] = { name: storeRef.region, netSales: 0, targetSales: 0, returnAmount: 0 };
      }
      regionMap[storeRef.region].netSales += row.net_sales;
      regionMap[storeRef.region].targetSales += row.sales_target;
      regionMap[storeRef.region].returnAmount += row.returns_amount;

      // Category Performance Accumulation
      if (!categoryMap[row.product_category]) {
        categoryMap[row.product_category] = { name: row.product_category, netSales: 0, grossSales: 0, discountAmount: 0, returnAmount: 0, unitsSold: 0 };
      }
      categoryMap[row.product_category].netSales += row.net_sales;
      categoryMap[row.product_category].grossSales += row.gross_sales;
      categoryMap[row.product_category].discountAmount += row.discount_amount;
      categoryMap[row.product_category].returnAmount += row.returns_amount;
      categoryMap[row.product_category].unitsSold += row.units_sold;

      // Store Performance Accumulation
      if (!storeMap[row.store_id]) {
        storeMap[row.store_id] = {
          id: row.store_id,
          name: storeRef.store_name,
          city: storeRef.city,
          region: storeRef.region,
          format: storeRef.store_format,
          netSales: 0,
          targetSales: 0,
          returnAmount: 0,
          transactions: 0,
          footfall: 0,
          ratingSum: 0,
          ratingCount: 0,
          marketingSpend: 0
        };
      }
      storeMap[row.store_id].netSales += row.net_sales;
      storeMap[row.store_id].targetSales += row.sales_target;
      storeMap[row.store_id].returnAmount += row.returns_amount;
      storeMap[row.store_id].transactions += row.transactions;
      storeMap[row.store_id].footfall += row.footfall;
      if (row.customer_rating) {
        storeMap[row.store_id].ratingSum += row.customer_rating;
        storeMap[row.store_id].ratingCount += 1;
      }
      storeMap[row.store_id].marketingSpend += row.marketing_spend || 0;

      // Check stockout alert criteria
      if (row.stockouts > 0) {
        criticalList.push({
          storeName: storeRef.store_name,
          category: row.product_category,
          stock: row.inventory_on_hand,
          reorder: 250, // default estimate threshold
        });
      }
    }

    const weeklyTrend: WeeklyTrendData[] = Object.values(weeklyMap).sort((a, b) => a.week.localeCompare(b.week));
    
    const regionPerformance: RegionPerformanceData[] = Object.values(regionMap).map(r => ({
      name: r.name,
      netSales: r.netSales,
      targetSales: r.targetSales,
      targetAchievement: r.targetSales ? (r.netSales / r.targetSales) * 100 : 0,
      returnRate: r.netSales ? (r.returnAmount / r.netSales) * 100 : 0,
    }));

    const categoryPerformance: CategoryPerformanceData[] = Object.values(categoryMap).map(c => ({
      name: c.name,
      netSales: c.netSales,
      unitsSold: c.unitsSold,
      returnRate: c.netSales ? (c.returnAmount / c.netSales) * 100 : 0,
      discountRate: c.grossSales ? (c.discountAmount / c.grossSales) * 100 : 0,
    }));

    const storePerformance: StorePerformanceData[] = Object.values(storeMap).map(s => ({
      id: s.id,
      name: s.name,
      city: s.city,
      region: s.region,
      format: s.format,
      netSales: s.netSales,
      targetSales: s.targetSales,
      targetAchievement: s.targetSales ? (s.netSales / s.targetSales) * 100 : 0,
      returnRate: s.netSales ? (s.returnAmount / s.netSales) * 100 : 0,
      returnAmount: s.returnAmount,
      transactions: s.transactions,
      footfall: s.footfall,
      customerRating: s.ratingCount ? s.ratingSum / s.ratingCount : 0,
      marketingSpend: s.marketingSpend,
    }));

    // Identify high risk stores and categories for stockout reporting
    const highRiskStores = storePerformance.filter(s => {
      const storeRows = filteredSalesRecords.filter(r => r.store_id === s.id);
      const stockouts = storeRows.filter(r => r.stockouts > 0).length;
      return stockouts > 0;
    }).sort((a, b) => {
      const aStocks = filteredSalesRecords.filter(r => r.store_id === a.id && r.stockouts > 0).length;
      const bStocks = filteredSalesRecords.filter(r => r.store_id === b.id && r.stockouts > 0).length;
      return bStocks - aStocks;
    });

    const highRiskCategories = Array.from(new Set(filteredSalesRecords.filter(r => r.stockouts > 0).map(r => r.product_category)));

    return {
      weeklyTrend,
      regionPerformance,
      categoryPerformance,
      storePerformance,
      stockoutAlerts: {
        criticalList,
        highRiskStores,
        highRiskCategories,
      }
    };
  }, [filteredSalesRecords, stores]);

  // Store performance subsets for AI summaries
  const consultingStoreSubsets = useMemo(() => {
    const missingTargets = chartsData.storePerformance
      .filter(s => s.targetAchievement < 100)
      .sort((a, b) => a.targetAchievement - b.targetAchievement);
      
    const highReturns = chartsData.storePerformance
      .filter(s => s.returnRate > 0)
      .sort((a, b) => b.returnRate - a.returnRate);

    return {
      missingTargets,
      highReturns
    };
  }, [chartsData.storePerformance]);

  // Export filtered data as CSV file
  const handleExportFilteredData = () => {
    if (filteredSalesRecords.length === 0) return;

    // Build header row
    const headers = [
      "week_start_date", "store_id", "store_name", "region", "city", "store_format", 
      "product_category", "gross_sales", "discount_amount", "discount_rate", 
      "net_sales", "sales_target", "target_achievement", "transactions", 
      "footfall", "conversion_rate", "returns_amount", "return_rate", 
      "units_sold", "inventory_on_hand", "stockouts", "customer_rating", "marketing_spend"
    ];

    const csvRows = [headers.join(",")];

    for (const row of filteredSalesRecords) {
      const storeRef = stores.find(s => s.store_id === row.store_id);
      if (!storeRef) continue;

      const discountRate = row.gross_sales ? (row.discount_amount / row.gross_sales) * 100 : 0;
      const targetAchievement = row.sales_target ? (row.net_sales / row.sales_target) * 100 : 0;
      const conversionRate = row.footfall ? (row.transactions / row.footfall) * 100 : 0;
      const returnRate = row.net_sales ? (row.returns_amount / row.net_sales) * 100 : 0;

      const cols = [
        row.week_start_date,
        row.store_id,
        `"${storeRef.store_name}"`,
        storeRef.region,
        storeRef.city,
        storeRef.store_format,
        row.product_category,
        row.gross_sales,
        row.discount_amount,
        discountRate.toFixed(2),
        row.net_sales,
        row.sales_target,
        targetAchievement.toFixed(2),
        row.transactions,
        row.footfall,
        conversionRate.toFixed(2),
        row.returns_amount,
        returnRate.toFixed(2),
        row.units_sold,
        row.inventory_on_hand,
        row.stockouts,
        row.customer_rating,
        row.marketing_spend
      ];

      csvRows.push(cols.join(","));
    }

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Retail_Sales_Intelligence_${activeFilters.region !== "All" ? activeFilters.region + "_" : ""}Filtered_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Copy shareable app link to clipboard
  const handleCopyShareLink = () => {
    const currentUrl = window.location.href;
    navigator.clipboard.writeText(currentUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800 antialiased font-sans pb-12">
      {/* Header Portal Banner */}
      <header className="bg-slate-900 text-white border-b border-slate-800 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-950/40 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-sky-800 via-sky-500 to-teal-400" />
        
        <div className="max-w-7xl mx-auto px-4 py-5 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3.5">
              <div className="bg-gradient-to-br from-sky-600 to-sky-800 p-2.5 rounded-xl shadow-md border border-sky-400/20">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-xs text-sky-400 tracking-widest uppercase">Enterprise Analytics</span>
                  <span className="text-slate-500 text-xs">|</span>
                  <span className="text-slate-400 text-xs font-semibold">Retail Operations Portal</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white mt-0.5">
                  Retail Sales Intelligence Platform
                </h1>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleLoadDemoData}
                disabled={dataSource === "Global Retail Case Demo (Pre-loaded)"}
                className={`flex items-center space-x-1.5 text-xs font-bold px-3 py-2 rounded-lg transition-all border ${
                  dataSource === "Global Retail Case Demo (Pre-loaded)"
                    ? "bg-slate-800/50 text-slate-500 border-slate-800 cursor-not-allowed"
                    : "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700 cursor-pointer"
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Demo Case</span>
              </button>

              <button
                onClick={handleCopyShareLink}
                className="flex items-center space-x-1.5 text-xs font-bold bg-sky-700 hover:bg-sky-600 text-white px-3 py-2 rounded-lg transition-all shadow-md cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? "Link Copied!" : "Share Dashboard"}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <motion.main 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6 flex-1 w-full"
      >
        {/* Info banner about dataset scale */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="bg-sky-50 border border-sky-100 rounded-xl p-3.5 flex items-start space-x-3 text-sky-900 shadow-xxs"
        >
          <Info className="w-5 h-5 text-sky-700 flex-shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold">Operational Context: </span>
            Currently analyzing <span className="font-bold">{filteredSalesRecords.length.toLocaleString()} of {sales.length.toLocaleString()} sales rows</span> matched against <span className="font-bold">{stores.length} store master records</span>. Data covers 5 retail regions (East, West, Central, South, North) with advanced stockout and return indices calculated in real-time.
          </div>
        </motion.div>

        {/* Data Integration Panel */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <UploadModal onDataLoaded={handleLoadCustomData} currentSource={dataSource} />
        </motion.section>

        {/* Filters */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <FilterBar
            filters={dropdownFilters}
            activeFilters={activeFilters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
          />
        </motion.section>

        {/* KPI Cards Row */}
        <motion.section 
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 gap-4"
        >
          {/* Net Sales */}
          <MetricCard
            title="Net Sales"
            value={`$${aggregatedKPIs.netSales.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subValue={`Gross: $${aggregatedKPIs.grossSales.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            icon={DollarSign}
            colorClass="bg-sky-800"
            tooltip="Total sales minus discount amounts across filtered parameters"
          />

          {/* Target Achievement */}
          <MetricCard
            title="Target Achievement"
            value={`${aggregatedKPIs.targetAchievement.toFixed(1)}%`}
            subValue={`Target: $${aggregatedKPIs.targetSales.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            icon={Target}
            colorClass="bg-teal-500"
            progress={aggregatedKPIs.targetAchievement}
            tooltip="Percentage of target sales achieved by net sales"
          />

          {/* ATV (Average Transaction Value) */}
          <MetricCard
            title="Avg Ticket Value"
            value={`$${aggregatedKPIs.atv.toFixed(2)}`}
            subValue={`Units Sold: ${aggregatedKPIs.unitsSold?.toLocaleString() || "0"}`}
            icon={ShoppingCart}
            colorClass="bg-indigo-500"
            tooltip="Average net sales per checkout transaction"
          />

          {/* Conversion Rate */}
          <MetricCard
            title="Conversion Rate"
            value={`${aggregatedKPIs.conversionRate.toFixed(2)}%`}
            subValue="Benchmark: ~15.0%"
            icon={Users}
            colorClass="bg-emerald-500"
            trend={{
              value: aggregatedKPIs.conversionRate,
              isPositive: aggregatedKPIs.conversionRate >= 15.0,
              label: "Traffic to Checkout"
            }}
            tooltip="Checkout transactions divided by visitor traffic (footfall) count"
          />

          {/* Return Rate */}
          <MetricCard
            title="Return Rate"
            value={`${aggregatedKPIs.returnRate.toFixed(2)}%`}
            subValue="Target: <5.0%"
            icon={Undo2}
            colorClass="bg-rose-500"
            trend={{
              value: aggregatedKPIs.returnRate,
              isPositive: aggregatedKPIs.returnRate < 5.0,
              label: "of Net Sales"
            }}
            tooltip="Return Amount as a percentage of Net Sales. Lower is optimal."
          />

          {/* Discount Rate */}
          <MetricCard
            title="Discount Rate"
            value={`${aggregatedKPIs.discountRate.toFixed(2)}%`}
            subValue="Target: <10.0%"
            icon={Percent}
            colorClass="bg-amber-500"
            trend={{
              value: aggregatedKPIs.discountRate,
              isPositive: aggregatedKPIs.discountRate < 10.0,
              label: "of Gross Sales"
            }}
            tooltip="Discount Amount divided by Gross Sales"
          />

          {/* Stockout Incidents */}
          <MetricCard
            title="Stockout events"
            value={`${aggregatedKPIs.stockoutCount}`}
            subValue="Target: 0 incidents"
            icon={AlertTriangle}
            colorClass="bg-red-500"
            trend={{
              value: aggregatedKPIs.stockoutCount,
              isPositive: aggregatedKPIs.stockoutCount === 0,
              label: "Active Risks Flagged"
            }}
            tooltip="Count of product categories/stores that experienced stockouts"
          />

          {/* Customer Rating */}
          <MetricCard
            title="Cust. Rating"
            value={`${aggregatedKPIs.avgCustomerRating.toFixed(2)}`}
            subValue="Out of 5.0"
            icon={Star}
            colorClass="bg-amber-400"
            trend={{
              value: aggregatedKPIs.avgCustomerRating * 20, // percentage representation for arrow rating
              isPositive: aggregatedKPIs.avgCustomerRating >= 4.0,
              label: "Overall Score"
            }}
            tooltip="Weighted average of customer ratings on checkout feedback"
          />

          {/* Marketing Spend */}
          <MetricCard
            title="Marketing Spend"
            value={`$${aggregatedKPIs.totalMarketingSpend.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            subValue="Campaign Outlay"
            icon={Megaphone}
            colorClass="bg-blue-600"
            tooltip="Sum of marketing spends allocated to active store categories"
          />
        </motion.section>

        {/* Operational Insights Summary (Best/Worst Regions, Underperforming Stores, High-Return Categories) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
          <OperationalInsightsSummary
            regionPerformance={chartsData.regionPerformance}
            categoryPerformance={chartsData.categoryPerformance}
            storePerformance={chartsData.storePerformance}
            missingTargets={consultingStoreSubsets.missingTargets}
          />
        </motion.section>

        {/* Charts Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Charts
            weeklyTrend={chartsData.weeklyTrend}
            regionPerformance={chartsData.regionPerformance}
            categoryPerformance={chartsData.categoryPerformance}
            storePerformance={chartsData.storePerformance}
            stockoutAlerts={chartsData.stockoutAlerts}
          />
        </motion.section>

        {/* Predictive Simulator Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
        >
          <PredictiveSimulator
            summaryMetrics={aggregatedKPIs}
            categoryPerformance={chartsData.categoryPerformance}
          />
        </motion.section>

        {/* Bottom Grid: Consulting Report and Actions */}
        <motion.section 
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* AI Briefing (Span 2) */}
          <div className="lg:col-span-2">
            <ConsultingBriefing
              summaryMetrics={aggregatedKPIs}
              regionPerformance={chartsData.regionPerformance}
              storePerformance={consultingStoreSubsets}
              categoryPerformance={chartsData.categoryPerformance}
              stockoutAlerts={chartsData.stockoutAlerts}
            />
          </div>

          {/* Quick Actions & Data Export */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-3 border-b border-gray-50 pb-2">
                Export &amp; Share Panel
              </h2>
              <p className="text-xs text-gray-500 leading-relaxed mb-4">
                Export current filtered sales records and store intelligence matrices. The exporter includes full recalculated KPIs (Discount Rate, Return Rate, and stock indices) for client presentations.
              </p>

              <div className="space-y-3">
                <button
                  onClick={handleExportFilteredData}
                  disabled={filteredSalesRecords.length === 0}
                  className={`w-full flex items-center justify-between text-xs font-bold p-3 rounded-lg border transition-all ${
                    filteredSalesRecords.length === 0
                      ? "bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed"
                      : "bg-sky-50 text-sky-800 border-sky-100 hover:bg-sky-100/70 hover:border-sky-200 cursor-pointer"
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Download Filtered CSV Log</span>
                  </div>
                  <span className="text-xxs bg-sky-200/50 text-sky-900 px-2 py-0.5 rounded-full font-bold">
                    {filteredSalesRecords.length.toLocaleString()} rows
                  </span>
                </button>

                <div className="border border-slate-100 bg-slate-50/50 p-3 rounded-lg text-xxs text-slate-500 leading-relaxed space-y-1.5">
                  <span className="font-bold text-slate-700 block">Export Specifications:</span>
                  <div>• Format: Standard RFC-4180 Comma Separated Values</div>
                  <div>• Schema: Includes both Store Master and Weekly Sales joined parameters</div>
                  <div>• Computations: Conversion, return, discount rates appended statically</div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-50 mt-4 text-center">
              <span className="text-xxs text-gray-400 block font-semibold uppercase">
                Retail Intelligence Portal v1.0
              </span>
              <span className="text-xxs text-gray-400 block mt-1">
                Engineered for Executive Operations Briefings
              </span>
            </div>
          </div>
        </motion.section>
      </motion.main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-400 mt-12 pt-6 border-t border-gray-100 max-w-7xl mx-auto w-full px-4">
        &copy; {new Date().getFullYear()} Retail Sales Intelligence Platform. All Rights Reserved. Confidential Enterprise Portal.
      </footer>
    </div>
  );
}
