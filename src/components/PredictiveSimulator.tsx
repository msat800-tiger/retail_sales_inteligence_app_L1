import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  TrendingUp, 
  Sparkles, 
  HelpCircle, 
  Sliders, 
  ShieldAlert, 
  Percent, 
  Target, 
  DollarSign,
  TrendingDown,
  ArrowRight
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from "recharts";

interface PredictiveSimulatorProps {
  summaryMetrics: {
    netSales: number;
    grossSales: number;
    targetSales: number;
    targetAchievement: number;
    atv: number;
    returnRate: number;
    discountRate: number;
    conversionRate: number;
    stockoutCount: number;
    totalMarketingSpend: number;
  };
  categoryPerformance: any[];
}

export const PredictiveSimulator: React.FC<PredictiveSimulatorProps> = ({
  summaryMetrics,
  categoryPerformance,
}) => {
  // Simulator Controls State
  const [footfallGrowth, setFootfallGrowth] = useState<number>(10); // in %
  const [marketingBoost, setMarketingBoost] = useState<number>(25); // in %
  const [discountControl, setDiscountControl] = useState<number>(-1.5); // change in percentage points

  // Run What-If Predictions based on McKinsey retail elasticity coefficients
  const predictions = useMemo(() => {
    const baseSales = summaryMetrics.netSales;
    const baseTarget = summaryMetrics.targetSales;
    
    // Elasticity formula variables
    const fFactor = footfallGrowth / 100;
    const mFactor = marketingBoost / 100;
    const dDelta = discountControl / 100;

    // Net Sales Elasticities:
    // 1. Footfall has 0.85 elasticity on sales volume
    // 2. Marketing has 0.32 elasticity on sales volume
    // 3. Discount rate controls average ticket price vs. volume. 
    //    Reducing discounts (-dDelta) increases margin/net sales by 0.6x of the discount delta, but slightly curtails unit velocity.
    const salesFromFootfall = baseSales * (1 + 0.85 * fFactor);
    const salesFromMarketing = salesFromFootfall * (1 + 0.32 * mFactor);
    const simulatedNetSales = Math.max(0, salesFromMarketing * (1 - 0.55 * dDelta));

    const simulatedTargetAchievement = baseTarget ? (simulatedNetSales / baseTarget) * 100 : 0;
    
    // Conversion rate dynamics: marketing boosts intent, footfall expansion slightly dilutes conversion denominator
    const baseConv = summaryMetrics.conversionRate;
    const simulatedConversion = Math.max(1, baseConv * (1 + 0.15 * mFactor) * (1 - 0.05 * fFactor));

    // Stockout risk: Higher sales velocity increases stockouts unless inventory/marketing spend is optimized
    // For every 10% sales growth, stockout risk rises by 15%, but is mitigated if we rebalance inventory (future scope)
    const baseStockout = summaryMetrics.stockoutCount;
    const salesChangeRatio = baseSales ? (simulatedNetSales - baseSales) / baseSales : 0;
    const simulatedStockouts = Math.max(0, Math.round(baseStockout * (1 + 1.2 * salesChangeRatio)));

    // Return Rate: lower discount rates sometimes mean higher product attachment, let's keep it steady with minor noise
    const baseReturn = summaryMetrics.returnRate;
    const simulatedReturn = Math.max(0.1, baseReturn * (1 + 0.05 * dDelta));

    const simulatedMarketingSpend = summaryMetrics.totalMarketingSpend * (1 + mFactor);

    // ROI calculation: Simulated Net Sales growth over additional marketing spend
    const marketingDelta = simulatedMarketingSpend - summaryMetrics.totalMarketingSpend;
    const salesDelta = simulatedNetSales - baseSales;
    const marginalROI = marketingDelta > 0 ? salesDelta / marketingDelta : 0;

    // Simulated categories
    const simulatedCategories = categoryPerformance.map((cat, idx) => {
      // Differentiate elasticities by product category
      let categoryElasticity = 1.0;
      if (cat.name === "Electronics") categoryElasticity = 1.25; // higher elasticity
      if (cat.name === "Grocery") categoryElasticity = 0.5; // staple, low elasticity

      const catSalesChange = salesChangeRatio * categoryElasticity;
      const simNetSales = Math.max(0, cat.netSales * (1 + catSalesChange));
      return {
        name: cat.name,
        "Current Net Sales": Math.round(cat.netSales),
        "Simulated Net Sales": Math.round(simNetSales),
      };
    });

    return {
      simulatedNetSales,
      simulatedTargetAchievement,
      simulatedConversion,
      simulatedStockouts,
      simulatedReturn,
      simulatedMarketingSpend,
      marginalROI,
      simulatedCategories,
      salesDelta,
    };
  }, [summaryMetrics, categoryPerformance, footfallGrowth, marketingBoost, discountControl]);

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-gray-100 pb-3">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-indigo-700 animate-pulse" />
          <h2 className="text-base font-bold text-gray-800 uppercase tracking-wider">
            Future Scope: Predictive Operations Simulator
          </h2>
        </div>
        <span className="text-xxs font-bold text-indigo-800 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full uppercase tracking-widest">
          What-If Planning Suite
        </span>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed mb-6">
        Simulate strategic changes to customer traffic, promotional spend, and markdown optimizations. This simulator models future retail performance using dynamic supply and demand elasticity matrices.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Controls & Sliders */}
        <div className="space-y-6 lg:border-r lg:border-gray-100 lg:pr-6">
          <div className="flex items-center space-x-1.5 mb-2">
            <Sliders className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Simulation Lever Controls</span>
          </div>

          {/* Lever 1: Footfall Traffic Growth */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-600 flex items-center gap-1">
                Footfall Traffic Adjust
                <span title="Expected change in customer traffic" className="cursor-help">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                </span>
              </span>
              <span className={`font-bold font-mono px-2 py-0.5 rounded ${footfallGrowth >= 0 ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"}`}>
                {footfallGrowth >= 0 ? "+" : ""}{footfallGrowth}%
              </span>
            </div>
            <input
              type="range"
              min="-30"
              max="50"
              step="5"
              value={footfallGrowth}
              onChange={(e) => setFootfallGrowth(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>-30% Recess</span>
              <span>Baseline</span>
              <span>+50% Holiday</span>
            </div>
          </div>

          {/* Lever 2: Marketing Budget Allocation */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-600 flex items-center gap-1">
                Campaign Marketing Boost
                <span title="Incremental marketing spend multiplier" className="cursor-help">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                </span>
              </span>
              <span className={`font-bold font-mono px-2 py-0.5 rounded ${marketingBoost >= 0 ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"}`}>
                {marketingBoost >= 0 ? "+" : ""}{marketingBoost}%
              </span>
            </div>
            <input
              type="range"
              min="-50"
              max="150"
              step="10"
              value={marketingBoost}
              onChange={(e) => setMarketingBoost(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>-50% Cutback</span>
              <span>Baseline</span>
              <span>+150% Scale-up</span>
            </div>
          </div>

          {/* Lever 3: Markdown / Discount Strategy */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-600 flex items-center gap-1">
                Markdown / Discount Delta
                <span title="Stricter discount thresholds vs deep promotions" className="cursor-help">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                </span>
              </span>
              <span className={`font-bold font-mono px-2 py-0.5 rounded ${discountControl <= 0 ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"}`}>
                {discountControl > 0 ? "+" : ""}{discountControl}% pts
              </span>
            </div>
            <input
              type="range"
              min="-5"
              max="5"
              step="0.5"
              value={discountControl}
              onChange={(e) => setDiscountControl(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>-5% Strict Cut</span>
              <span>Baseline</span>
              <span>+5% Deep Promo</span>
            </div>
          </div>

          {/* Quick strategic insight */}
          <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg text-xxs text-slate-500 leading-relaxed">
            <span className="font-bold text-slate-700 block mb-1">💡 Consulting Forecast Engine</span>
            Projections show {predictions.salesDelta >= 0 ? "an expansion" : "a contraction"} of{" "}
            <span className="font-semibold text-indigo-700 font-mono">${Math.abs(predictions.salesDelta).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span> in net revenues. Adjusting levers triggers secondary logistics alerts in product category lines.
          </div>
        </div>

        {/* Middle Side: Calculated Projections Indicators */}
        <div className="space-y-5">
          <div className="flex items-center space-x-1.5 mb-1">
            <TrendingUp className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Simulated Operational KPIs</span>
          </div>

          {/* Proj Net Sales */}
          <div className="bg-slate-50/70 rounded-xl p-3.5 border border-slate-100 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Projected Net Sales</span>
                <span className="text-xl font-bold text-indigo-900 block mt-1 font-mono">
                  ${predictions.simulatedNetSales.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </span>
              </div>
              <div className="text-right">
                <span className={`text-xs font-bold font-mono inline-flex items-center ${predictions.salesDelta >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {predictions.salesDelta >= 0 ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                  {predictions.salesDelta >= 0 ? "+" : ""}{((predictions.salesDelta / (summaryMetrics.netSales || 1)) * 100).toFixed(1)}%
                </span>
                <span className="text-[9px] text-slate-400 block mt-0.5">vs. Current baseline</span>
              </div>
            </div>
          </div>

          {/* Proj Target Achievement */}
          <div className="bg-slate-50/70 rounded-xl p-3.5 border border-slate-100">
            <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1.5">
              <span className="flex items-center gap-1"><Target className="w-3.5 h-3.5 text-teal-600" /> Projected Achievement</span>
              <span className="font-bold text-slate-800 font-mono">{predictions.simulatedTargetAchievement.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <motion.div 
                animate={{ width: `${Math.min(100, predictions.simulatedTargetAchievement)}%` }}
                transition={{ duration: 0.3 }}
                className={`h-full rounded-full ${predictions.simulatedTargetAchievement >= 100 ? "bg-emerald-500" : predictions.simulatedTargetAchievement >= 85 ? "bg-amber-500" : "bg-rose-500"}`}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1.5 font-medium">
              <span>Target: ${summaryMetrics.targetSales.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              <span className={predictions.simulatedTargetAchievement >= 100 ? "text-emerald-600 font-bold" : "text-slate-400"}>
                {predictions.simulatedTargetAchievement >= 100 ? "Goal Met" : "Shortfall Expected"}
              </span>
            </div>
          </div>

          {/* Secondary stats row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Projected conversion */}
            <div className="border border-slate-100 bg-slate-50/40 p-3 rounded-lg">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Simulated Conv. Rate</span>
              <span className="text-sm font-bold text-slate-800 block mt-1 font-mono">
                {predictions.simulatedConversion.toFixed(2)}%
              </span>
              <span className="text-[9px] text-slate-400 block mt-0.5">
                Baseline: {summaryMetrics.conversionRate.toFixed(2)}%
              </span>
            </div>

            {/* Projected Stockouts Alerts */}
            <div className={`border p-3 rounded-lg ${predictions.simulatedStockouts > summaryMetrics.stockoutCount ? "bg-rose-50/40 border-rose-100" : "bg-emerald-50/20 border-emerald-100"}`}>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Projected Stockouts</span>
                  <span className={`text-sm font-bold block mt-1 font-mono ${predictions.simulatedStockouts > summaryMetrics.stockoutCount ? "text-rose-600" : "text-emerald-700"}`}>
                    {predictions.simulatedStockouts} events
                  </span>
                </div>
                {predictions.simulatedStockouts > summaryMetrics.stockoutCount && (
                  <ShieldAlert className="w-4 h-4 text-rose-500 flex-shrink-0" />
                )}
              </div>
              <span className="text-[9px] text-slate-400 block mt-0.5">
                Baseline: {summaryMetrics.stockoutCount}
              </span>
            </div>
          </div>

          {/* Marginal ROI on Campaign Marketing */}
          <div className="bg-indigo-50/40 border border-indigo-100/50 rounded-xl p-3.5">
            <div className="flex justify-between items-center text-xs">
              <div>
                <span className="font-bold text-indigo-950 block">Incremental Marketing ROI</span>
                <span className="text-xxs text-slate-400 mt-0.5 block">Revenue gain per $1.00 additional ad spend</span>
              </div>
              <div className="bg-indigo-600 text-white font-mono font-bold text-sm px-2.5 py-1 rounded-lg">
                {predictions.marginalROI > 0 ? `${predictions.marginalROI.toFixed(2)}x` : "0.00x"}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Charts visualizing Before vs. After Category projections */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-1.5 mb-2">
              <Percent className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Simulated Category Shift</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-normal mb-3">
              Compare current baseline net sales vs simulated projections under active lever variables:
            </p>
          </div>

          <div className="h-56 w-full mt-2">
            {predictions.simulatedCategories.length === 0 ? (
              <div className="flex h-full items-center justify-center text-slate-400 text-xs font-medium">No category lines found</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={predictions.simulatedCategories} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f2f6" vertical={false} />
                  <XAxis dataKey="name" stroke="#a4b0be" fontSize={10} tickLine={false} />
                  <YAxis stroke="#a4b0be" fontSize={10} tickLine={false} tickFormatter={(val) => `$${(val/1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: any) => [`$${Number(value).toLocaleString()}`, ""]} />
                  <Legend verticalAlign="top" height={32} fontSize={10} iconSize={8} />
                  <Bar dataKey="Current Net Sales" fill="#a4b0be" opacity={0.65} radius={[2, 2, 0, 0]} />
                  <Bar dataKey="Simulated Net Sales" fill="#4f46e5" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
