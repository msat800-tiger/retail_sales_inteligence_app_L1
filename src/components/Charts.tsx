import React, { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { WeeklyTrendData, RegionPerformanceData, CategoryPerformanceData, StorePerformanceData } from "../types";
import { TrendingUp, Award, Layers, ShieldAlert } from "lucide-react";

interface ChartsProps {
  weeklyTrend: WeeklyTrendData[];
  regionPerformance: RegionPerformanceData[];
  categoryPerformance: CategoryPerformanceData[];
  storePerformance: StorePerformanceData[];
  stockoutAlerts: {
    criticalList: { storeName: string; category: string; stock: number; reorder: number }[];
    highRiskStores: any[];
    highRiskCategories: string[];
  };
}

export const Charts: React.FC<ChartsProps> = ({
  weeklyTrend,
  regionPerformance,
  categoryPerformance,
  storePerformance,
  stockoutAlerts,
}) => {
  const [leaderboardType, setLeaderboardType] = useState<"top" | "bottom">("top");
  const [regionViewType, setRegionViewType] = useState<"share" | "comparison">("share");

  // Format currency
  const formatCurrency = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
    return `$${val}`;
  };

  // Sort store performance
  const sortedStores = [...storePerformance].sort((a, b) => {
    return leaderboardType === "top"
      ? b.targetAchievement - a.targetAchievement
      : a.targetAchievement - b.targetAchievement;
  });
  const leaderboardData = sortedStores.slice(0, 10);

  // Colors
  const COLORS = ["#005A9C", "#0083B0", "#00B4DB", "#70A1FF", "#A4B0BE"];

  return (
    <div className="space-y-6">
      {/* Row 1: Weekly Trend & Regional Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Trend (Span 2) */}
        <div className="lg:col-span-2 bg-white p-5 border border-gray-100 rounded-xl shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-sky-600" />
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Weekly Sales vs. Target Trend</h3>
            </div>
            <span className="text-xs text-gray-400">Time-series performance analysis</span>
          </div>
          
          <div className="h-72 w-full">
            {weeklyTrend.length === 0 ? (
              <div className="flex h-full items-center justify-center text-gray-400 text-xs font-medium">No data matching active filters</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyTrend} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f2f6" />
                  <XAxis dataKey="week" stroke="#a4b0be" fontSize={11} tickLine={false} />
                  <YAxis stroke="#a4b0be" fontSize={11} tickLine={false} tickFormatter={formatCurrency} />
                  <Tooltip
                    formatter={(value: any) => [`$${Number(value).toLocaleString()}`, ""]}
                    contentStyle={{ borderRadius: "8px", border: "1px solid #f1f2f6", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Line
                    type="monotone"
                    dataKey="netSales"
                    name="Net Sales"
                    stroke="#005A9C"
                    strokeWidth={3}
                    dot={{ r: 3, strokeWidth: 1 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="targetSales"
                    name="Target Sales"
                    stroke="#ff4757"
                    strokeDasharray="5 5"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Regional Performance */}
        <div className="bg-white p-5 border border-gray-100 rounded-xl shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-sky-600" />
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Regional Sales</h3>
            </div>
            
            <div className="flex bg-gray-100 p-0.5 rounded-lg text-xxs">
              <button
                className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                  regionViewType === "share" ? "bg-white text-sky-700 shadow-xs" : "text-gray-500 hover:text-gray-900"
                }`}
                onClick={() => setRegionViewType("share")}
              >
                Share
              </button>
              <button
                className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                  regionViewType === "comparison" ? "bg-white text-sky-700 shadow-xs" : "text-gray-500 hover:text-gray-900"
                }`}
                onClick={() => setRegionViewType("comparison")}
              >
                Vs. Target
              </button>
            </div>
          </div>
          
          <div className="h-72 w-full flex flex-col justify-between">
            {regionPerformance.length === 0 ? (
              <div className="flex h-full items-center justify-center text-gray-400 text-xs font-medium">No regional data available</div>
            ) : regionViewType === "share" ? (
              <>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={regionPerformance}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="netSales"
                        nameKey="name"
                      >
                        {regionPerformance.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: any) => [`$${Number(value).toLocaleString()}`, "Net Sales"]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Custom Legend showing values */}
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {regionPerformance.slice(0, 4).map((region, i) => (
                    <div key={region.name} className="flex items-center space-x-1.5 text-xs">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <div className="truncate flex-1">
                        <span className="font-semibold text-gray-700">{region.name}: </span>
                        <span className="text-gray-500">{region.targetAchievement.toFixed(0)}% achievement</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={regionPerformance} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f2f6" />
                    <XAxis dataKey="name" stroke="#a4b0be" fontSize={10} tickLine={false} />
                    <YAxis stroke="#a4b0be" fontSize={10} tickLine={false} tickFormatter={formatCurrency} />
                    <Tooltip
                      formatter={(value: any) => [`$${Number(value).toLocaleString()}`, ""]}
                      contentStyle={{ borderRadius: "8px", border: "1px solid #f1f2f6", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                    />
                    <Legend verticalAlign="top" height={28} fontSize={10} iconSize={8} />
                    <Bar dataKey="netSales" name="Net Sales" fill="#005A9C" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="targetSales" name="Target" fill="#ff4757" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Category Performance & Store Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Performance */}
        <div className="bg-white p-5 border border-gray-100 rounded-xl shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <Layers className="w-5 h-5 text-sky-600" />
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Category Sales & Return Rate</h3>
            </div>
          </div>
          
          <div className="h-72 w-full">
            {categoryPerformance.length === 0 ? (
              <div className="flex h-full items-center justify-center text-gray-400 text-xs font-medium">No category data matching active filters</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryPerformance} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f2f6" />
                  <XAxis type="number" stroke="#a4b0be" fontSize={11} tickLine={false} tickFormatter={formatCurrency} />
                  <YAxis dataKey="name" type="category" stroke="#a4b0be" fontSize={11} tickLine={false} width={80} />
                  <Tooltip
                    formatter={(value: any, name: string) => {
                      if (name === "Net Sales") return [`$${Number(value).toLocaleString()}`, name];
                      return [`${Number(value).toFixed(1)}%`, name];
                    }}
                    contentStyle={{ borderRadius: "8px", border: "1px solid #f1f2f6", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Bar dataKey="netSales" name="Net Sales" fill="#005A9C" radius={[0, 4, 4, 0]} barSize={20} />
                  <Bar dataKey="returnRate" name="Return Rate (%)" fill="#ff4757" radius={[0, 4, 4, 0]} barSize={8} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Store Leaderboard */}
        <div className="bg-white p-5 border border-gray-100 rounded-xl shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-sky-600" />
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Store Target Achievement Leaderboard</h3>
            </div>
            
            <div className="flex bg-gray-100 p-0.5 rounded-lg text-xs">
              <button
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  leaderboardType === "top" ? "bg-white text-sky-700 shadow-xs" : "text-gray-500 hover:text-gray-900"
                }`}
                onClick={() => setLeaderboardType("top")}
              >
                Top Performers
              </button>
              <button
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  leaderboardType === "bottom" ? "bg-white text-rose-700 shadow-xs" : "text-gray-500 hover:text-gray-900"
                }`}
                onClick={() => setLeaderboardType("bottom")}
              >
                Underperformers
              </button>
            </div>
          </div>
          
          <div className="h-72 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
            {leaderboardData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-gray-400 text-xs font-medium">No stores matching active filters</div>
            ) : (
              leaderboardData.map((store, i) => (
                <div key={store.id} className="flex items-center justify-between p-2.5 hover:bg-gray-50 rounded-lg transition-colors border border-gray-50">
                  <div className="flex items-center space-x-3 truncate">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      leaderboardType === "top"
                        ? i === 0 ? "bg-amber-100 text-amber-800" : i === 1 ? "bg-slate-200 text-slate-800" : "bg-gray-100 text-gray-700"
                        : i === 0 ? "bg-rose-100 text-rose-800" : "bg-gray-100 text-gray-700"
                    }`}>
                      {i + 1}
                    </span>
                    <div className="truncate">
                      <span className="font-semibold text-gray-800 text-sm block truncate">{store.name}</span>
                      <span className="text-xs text-gray-400 font-medium block">{store.city} | {store.format}</span>
                    </div>
                  </div>
                  
                  <div className="text-right flex-shrink-0 ml-4">
                    <span className="text-sm font-bold text-gray-900 block">${store.netSales.toLocaleString()}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                      store.targetAchievement >= 100
                        ? "bg-emerald-50 text-emerald-700"
                        : store.targetAchievement >= 85
                        ? "bg-amber-50 text-amber-700"
                        : "bg-rose-50 text-rose-700"
                    }`}>
                      {store.targetAchievement.toFixed(1)}% Achieved
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Stockout Vulnerabilities Alert Panel */}
      <div className="bg-white p-5 border border-gray-100 rounded-xl shadow-xs">
        <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-rose-500 animate-pulse" />
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Critical Stockout Vulnerabilities</h3>
          </div>
          <span className="text-xs bg-rose-50 text-rose-700 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
            {stockoutAlerts.criticalList.length} Immediate Risks Flagged
          </span>
        </div>

        {stockoutAlerts.criticalList.length === 0 ? (
          <div className="text-center py-6 text-gray-400 text-xs font-medium">
            ✅ Supply chain health optimal. No critical stockout warnings found for active filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stockoutAlerts.criticalList.slice(0, 9).map((alert, idx) => (
              <div key={idx} className="border border-rose-100 bg-rose-50/20 p-3.5 rounded-lg flex justify-between items-start hover:bg-rose-50/40 transition-colors">
                <div>
                  <span className="font-bold text-sm text-gray-900 block truncate">{alert.storeName}</span>
                  <span className="text-xs bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded font-medium mt-1 inline-block">
                    {alert.category}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-rose-600 block">Stock: {alert.stock} units</span>
                  <span className="text-xxs text-gray-400 block mt-0.5">Reorder Cap: {alert.reorder}</span>
                  <span className="text-xxs bg-rose-100 text-rose-800 px-1 rounded mt-1.5 inline-block font-medium">Critical Under</span>
                </div>
              </div>
            ))}
            {stockoutAlerts.criticalList.length > 9 && (
              <div className="border border-gray-100 border-dashed p-3.5 rounded-lg flex items-center justify-center text-xs text-gray-400 font-semibold">
                + {stockoutAlerts.criticalList.length - 9} more critical inventory warnings flagged...
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
