import React from "react";
import { LucideIcon } from "lucide-react";
import { motion } from "motion/react";

interface MetricCardProps {
  title: string;
  value: string;
  subValue?: string;
  icon: LucideIcon;
  colorClass: string;
  progress?: number; // 0 to 100
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
  tooltip?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subValue,
  icon: Icon,
  colorClass,
  progress,
  trend,
  tooltip,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.15, ease: "easeOut" } }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between relative overflow-hidden group h-full cursor-default"
    >
      {/* Decorative hover gradient */}
      <div className={`absolute top-0 left-0 w-1.5 h-full ${colorClass}`} />
      
      <div className="flex justify-between items-start mb-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 block" title={tooltip}>
            {title}
          </span>
          <span className="text-2xl font-bold text-gray-900 tracking-tight mt-1 block">
            {value}
          </span>
        </div>
        <div className={`p-2.5 rounded-lg bg-gray-50 text-gray-500 group-hover:bg-opacity-80 transition-all duration-200`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {progress !== undefined && (
        <div className="mt-2">
          <div className="flex justify-between text-xs font-medium text-gray-500 mb-1">
            <span>Target Achievement</span>
            <span className={progress >= 100 ? "text-emerald-600 font-semibold" : progress >= 85 ? "text-amber-600" : "text-rose-600"}>
              {progress.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                progress >= 100 ? "bg-emerald-500" : progress >= 85 ? "bg-amber-500" : "bg-rose-500"
              }`}
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>
        </div>
      )}

      {trend && (
        <div className="flex items-center mt-3 text-xs">
          <span
            className={`font-semibold mr-1.5 flex items-center ${
              trend.isPositive ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {trend.isPositive ? "▲" : "▼"} {Math.abs(trend.value).toFixed(1)}%
          </span>
          <span className="text-gray-400">{trend.label}</span>
        </div>
      )}

      {subValue && !trend && !progress && (
        <div className="mt-2 text-xs text-gray-400 font-medium">
          {subValue}
        </div>
      )}
    </motion.div>
  );
};

