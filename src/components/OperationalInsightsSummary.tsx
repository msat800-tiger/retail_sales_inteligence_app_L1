import React from "react";
import { motion } from "motion/react";
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  ArrowUpRight, 
  CheckCircle2, 
  Percent, 
  DollarSign,
  ShoppingBag,
  Store,
  ChevronRight,
  ShieldAlert
} from "lucide-react";
import { RegionPerformanceData, CategoryPerformanceData, StorePerformanceData } from "../types";

interface OperationalInsightsSummaryProps {
  regionPerformance: RegionPerformanceData[];
  categoryPerformance: CategoryPerformanceData[];
  storePerformance: StorePerformanceData[];
  missingTargets: StorePerformanceData[];
}

export const OperationalInsightsSummary: React.FC<OperationalInsightsSummaryProps> = ({
  regionPerformance,
  categoryPerformance,
  storePerformance,
  missingTargets,
}) => {
  // 1. Identify Best and Worst Regions
  const sortedRegions = [...regionPerformance].sort((a, b) => b.targetAchievement - a.targetAchievement);
  const bestRegion = sortedRegions[0];
  const worstRegion = sortedRegions[sortedRegions.length - 1];

  // 2. Identify High Return Categories
  const sortedCategoriesByReturns = [...categoryPerformance].sort((a, b) => b.returnRate - a.returnRate);
  const highestReturnCategory = sortedCategoriesByReturns[0];
  const lowestReturnCategory = sortedCategoriesByReturns[sortedCategoriesByReturns.length - 1];

  // 3. Filter Underperforming Stores (Target Achievement < 100%)
  const underperformingStoresCount = missingTargets.length;
  const topUnderperformingStores = missingTargets.slice(0, 4);

  // Format currency
  const formatCurrency = (val: number) => {
    return `$${val.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* 1. Regional Performance Insights */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center space-x-2 mb-4 pb-2 border-b border-gray-50">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Region Performance Diagnostics</h3>
          </div>
          
          <p className="text-xs text-slate-500 leading-relaxed mb-5">
            Comparative analysis of regional sales target realization. Highlights organizational efficiency and volume leaders.
          </p>

          <div className="space-y-4">
            {/* Best Region */}
            {bestRegion ? (
              <div className="p-3 bg-emerald-50/40 border border-emerald-100/50 rounded-xl flex items-start space-x-3">
                <div className="bg-emerald-500 text-white p-1.5 rounded-lg mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="text-xxs font-bold text-emerald-800 uppercase tracking-wider">Top Achieving Region</span>
                    <span className="text-xs font-bold font-mono text-emerald-700">+{bestRegion.targetAchievement.toFixed(1)}%</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">{bestRegion.name} Region</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Delivered <span className="font-semibold text-slate-700">{formatCurrency(bestRegion.netSales)}</span> in net revenue against target.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 py-4 text-center">No regional metrics computed</div>
            )}

            {/* Worst Region */}
            {worstRegion && worstRegion !== bestRegion ? (
              <div className="p-3 bg-amber-50/40 border border-amber-100/50 rounded-xl flex items-start space-x-3">
                <div className="bg-amber-500 text-white p-1.5 rounded-lg mt-0.5">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="text-xxs font-bold text-amber-800 uppercase tracking-wider">Lagging Region</span>
                    <span className="text-xs font-bold font-mono text-amber-700">{worstRegion.targetAchievement.toFixed(1)}%</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">{worstRegion.name} Region</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Stagnating at <span className="font-semibold text-slate-700">{formatCurrency(worstRegion.netSales)}</span>. Demands localized marketing support.
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {regionPerformance.length > 2 && (
          <div className="mt-5 pt-3 border-t border-gray-50 flex justify-between items-center text-xxs text-slate-400 font-medium">
            <span>Portfolio spread: {(bestRegion.targetAchievement - (worstRegion?.targetAchievement || 0)).toFixed(1)}% variance</span>
            <span className="flex items-center text-indigo-600 font-bold hover:underline cursor-pointer">
              View Map Details <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
        )}
      </motion.div>

      {/* 2. Stores Missing Targets */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.12 }}
        className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-50">
            <div className="flex items-center space-x-2">
              <Store className="w-5 h-5 text-indigo-600" />
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Store Target Shortfalls</h3>
            </div>
            <span className="text-xxs font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
              {underperformingStoresCount} Under target
            </span>
          </div>
          
          <p className="text-xs text-slate-500 leading-relaxed mb-4">
            Prioritized underachieving footprints missing strategic performance targets. Action required to adjust pricing or allocations.
          </p>

          <div className="space-y-3">
            {topUnderperformingStores.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400 font-medium">
                🎉 Excellent. All active stores are achieving 100% of their sales targets.
              </div>
            ) : (
              topUnderperformingStores.map((store) => {
                const shortfall = store.targetSales - store.netSales;
                return (
                  <div key={store.id} className="p-2.5 rounded-lg border border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <div className="flex justify-between items-start text-xs">
                      <div>
                        <span className="font-bold text-slate-800 truncate block max-w-44">{store.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium">{store.city} | {store.format}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-rose-600 font-mono">-{formatCurrency(shortfall)}</span>
                        <span className="text-[9px] text-slate-400 block font-medium">Shortfall</span>
                      </div>
                    </div>

                    {/* Achievement Progress */}
                    <div className="mt-2">
                      <div className="flex justify-between text-[9px] text-slate-400 font-semibold mb-0.5">
                        <span>Target Progress</span>
                        <span className="font-mono text-slate-600">{store.targetAchievement.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className="bg-rose-500 h-full rounded-full" 
                          style={{ width: `${Math.max(5, Math.min(100, store.targetAchievement))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {underperformingStoresCount > 4 && (
          <div className="mt-4 pt-2 border-t border-gray-50 flex justify-end text-xxs font-bold text-slate-400">
            <span>+ {underperformingStoresCount - 4} more stores currently missing targets...</span>
          </div>
        )}
      </motion.div>

      {/* 3. Product Portfolio return rates */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.18 }}
        className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center space-x-2 mb-4 pb-2 border-b border-gray-50">
            <Percent className="w-5 h-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Product Returns Integrity</h3>
          </div>
          
          <p className="text-xs text-slate-500 leading-relaxed mb-5">
            Identify margin-eroding product return spikes. High returns often indicate sizing mismatch, description gaps, or quality complaints.
          </p>

          <div className="space-y-4">
            {/* Worst returns category */}
            {highestReturnCategory ? (
              <div className="p-3 bg-rose-50/40 border border-rose-100/50 rounded-xl flex items-start space-x-3">
                <div className="bg-rose-500 text-white p-1.5 rounded-lg mt-0.5">
                  <ShieldAlert className="w-4 h-4 animate-pulse" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="text-xxs font-bold text-rose-800 uppercase tracking-wider">Peak Return Category</span>
                    <span className="text-xs font-bold font-mono text-rose-600">{highestReturnCategory.returnRate.toFixed(1)}% Rate</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">{highestReturnCategory.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Experiencing heavy operational drag. Recommend instant supplier quality auditing and customer return-reason logging.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 py-4 text-center">No category returns tracked</div>
            )}

            {/* Best returns category */}
            {lowestReturnCategory && lowestReturnCategory !== highestReturnCategory ? (
              <div className="p-3 bg-emerald-50/40 border border-emerald-100/50 rounded-xl flex items-start space-x-3">
                <div className="bg-emerald-500 text-white p-1.5 rounded-lg mt-0.5">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="text-xxs font-bold text-emerald-800 uppercase tracking-wider">Lowest Return Rate</span>
                    <span className="text-xs font-bold font-mono text-emerald-600">{lowestReturnCategory.returnRate.toFixed(1)}% Rate</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">{lowestReturnCategory.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Extremely stable customer attachment. Ideal candidate for cross-selling and featured promotion campaigns.
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-gray-50 flex justify-between items-center text-xxs text-slate-400 font-semibold">
          <span>Benchmark Limit: &lt; 5.0% return rate</span>
          <span className="text-slate-500">Units Tracked: {highestReturnCategory?.unitsSold?.toLocaleString() || 0}</span>
        </div>
      </motion.div>
    </div>
  );
};
