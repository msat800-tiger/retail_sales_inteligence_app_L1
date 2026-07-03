import React from "react";
import { ActiveFilters, DashboardFilters } from "../types";
import { Filter, RotateCcw } from "lucide-react";

interface FilterBarProps {
  filters: DashboardFilters;
  activeFilters: ActiveFilters;
  onFilterChange: (key: keyof ActiveFilters, value: string) => void;
  onResetFilters: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  activeFilters,
  onFilterChange,
  onResetFilters,
}) => {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-xs">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-3 md:space-y-0 pb-3 border-b border-gray-50 mb-3">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-sky-700" />
          <span className="font-bold text-xs uppercase tracking-wider text-gray-700">Analytical Filter Console</span>
        </div>
        <button
          onClick={onResetFilters}
          className="flex items-center space-x-1.5 text-xs text-rose-600 hover:text-rose-800 font-bold transition-colors bg-rose-50 hover:bg-rose-100/50 px-2.5 py-1 rounded-md"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset All Filters</span>
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Week Filter */}
        <div>
          <label className="text-xxs font-bold text-gray-400 uppercase tracking-wider block mb-1">Fiscal Week</label>
          <select
            value={activeFilters.week}
            onChange={(e) => onFilterChange("week", e.target.value)}
            className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-lg p-2 text-gray-700 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all cursor-pointer"
          >
            <option value="All">All Weeks ({filters.weeks.length})</option>
            {filters.weeks.map((week) => (
              <option key={week} value={week}>
                {week}
              </option>
            ))}
          </select>
        </div>

        {/* Region Filter */}
        <div>
          <label className="text-xxs font-bold text-gray-400 uppercase tracking-wider block mb-1">Region</label>
          <select
            value={activeFilters.region}
            onChange={(e) => onFilterChange("region", e.target.value)}
            className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-lg p-2 text-gray-700 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all cursor-pointer"
          >
            <option value="All">All Regions ({filters.regions.length})</option>
            {filters.regions.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>

        {/* Store Format Filter */}
        <div>
          <label className="text-xxs font-bold text-gray-400 uppercase tracking-wider block mb-1">Store Format</label>
          <select
            value={activeFilters.storeFormat}
            onChange={(e) => onFilterChange("storeFormat", e.target.value)}
            className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-lg p-2 text-gray-700 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all cursor-pointer"
          >
            <option value="All">All Formats ({filters.storeFormats.length})</option>
            {filters.storeFormats.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>
        </div>

        {/* City Filter */}
        <div>
          <label className="text-xxs font-bold text-gray-400 uppercase tracking-wider block mb-1">City</label>
          <select
            value={activeFilters.city}
            onChange={(e) => onFilterChange("city", e.target.value)}
            className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-lg p-2 text-gray-700 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all cursor-pointer"
          >
            <option value="All">All Cities ({filters.cities.length})</option>
            {filters.cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Store Name Filter */}
        <div>
          <label className="text-xxs font-bold text-gray-400 uppercase tracking-wider block mb-1">Store Location</label>
          <select
            value={activeFilters.store}
            onChange={(e) => onFilterChange("store", e.target.value)}
            className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-lg p-2 text-gray-700 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all cursor-pointer"
          >
            <option value="All">All Stores ({filters.stores.length})</option>
            {filters.stores.map((store) => (
              <option key={store} value={store}>
                {store}
              </option>
            ))}
          </select>
        </div>

        {/* Product Category Filter */}
        <div>
          <label className="text-xxs font-bold text-gray-400 uppercase tracking-wider block mb-1">Product Category</label>
          <select
            value={activeFilters.productCategory}
            onChange={(e) => onFilterChange("productCategory", e.target.value)}
            className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-lg p-2 text-gray-700 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all cursor-pointer"
          >
            <option value="All">All Categories ({filters.productCategories.length})</option>
            {filters.productCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
