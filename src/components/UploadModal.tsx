import React, { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { StoreRecord, SalesRecord } from "../types";
import { Upload, FileSpreadsheet, Download, RefreshCw, CheckCircle, AlertTriangle, HelpCircle } from "lucide-react";
import { SAMPLE_STORES, generateSampleWeeklySales } from "../sampleData";

interface UploadModalProps {
  onDataLoaded: (stores: StoreRecord[], sales: SalesRecord[], sourceName: string) => void;
  currentSource: string;
}

export const UploadModal: React.FC<UploadModalProps> = ({ onDataLoaded, currentSource }) => {
  const [storesFile, setStoresFile] = useState<File | null>(null);
  const [salesFile, setSalesFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const storesInputRef = useRef<HTMLInputElement>(null);
  const salesInputRef = useRef<HTMLInputElement>(null);

  // Helper to map and sanitize store records
  const mapStoreColumns = (rawRows: any[]): StoreRecord[] => {
    return rawRows.map((row) => {
      const getVal = (keys: string[]) => {
        const foundKey = Object.keys(row).find(k => keys.includes(k.toLowerCase().trim().replace(/_/g, "")));
        return foundKey ? String(row[foundKey]).trim() : "";
      };

      return {
        store_id: getVal(["storeid", "store_id", "id", "store id"]),
        store_name: getVal(["storename", "store_name", "name", "store name"]),
        region: getVal(["region", "zone", "area"]),
        city: getVal(["city", "location", "town"]),
        store_format: getVal(["storeformat", "store_format", "format", "type", "store format"]),
      };
    }).filter(s => s.store_id);
  };

  // Helper to map and sanitize sales records
  const mapSalesColumns = (rawRows: any[]): SalesRecord[] => {
    return rawRows.map((row) => {
      const getNum = (keys: string[], defaultVal = 0) => {
        const foundKey = Object.keys(row).find(k => keys.includes(k.toLowerCase().trim().replace(/_/g, "")));
        if (!foundKey) return defaultVal;
        const parsed = parseFloat(String(row[foundKey]).replace(/[^0-9.-]/g, ""));
        return isNaN(parsed) ? defaultVal : parsed;
      };

      const getStr = (keys: string[]) => {
        const foundKey = Object.keys(row).find(k => keys.includes(k.toLowerCase().trim().replace(/_/g, "")));
        return foundKey ? String(row[foundKey]).trim() : "";
      };

      const gross = getNum(["grosssales", "gross_sales", "gross", "sales gross"]);
      const disc = getNum(["discountamount", "discount_amount", "discount", "discounts"]);
      const net = getNum(["netsales", "net_sales", "net", "sales net"]) || (gross - disc);
      const target = getNum(["salestarget", "sales_target", "targetsales", "target_sales", "target", "sales target"]) || gross;
      const tx = getNum(["transactions", "transaction_count", "tx", "invoice count"], 1);
      const foot = getNum(["footfall", "visitorcount", "visitor_count", "visitors", "traffic"], tx);
      const retAmount = getNum(["returnsamount", "returnamount", "returns_amount", "return_amount", "returns", "refunds"]);
      const inventory = getNum(["inventoryonhand", "inventorylevel", "inventory_on_hand", "inventory_level", "inventory", "stock level"]);
      const stkCount = getNum(["stockouts", "stockoutflag", "stockout_flag", "stockout"]);

      return {
        week_start_date: getStr(["weekstartdate", "week_start_date", "week", "fiscalweek", "date", "week_ending"]),
        store_id: getStr(["storeid", "store_id", "id", "store id"]),
        product_category: getStr(["productcategory", "product_category", "category", "product"]),
        gross_sales: gross,
        discount_amount: disc,
        net_sales: net,
        sales_target: target,
        transactions: tx,
        footfall: foot,
        returns_amount: retAmount,
        units_sold: getNum(["unitssold", "units_sold", "quantity", "qty"]),
        inventory_on_hand: inventory,
        stockouts: stkCount,
        customer_rating: getNum(["customerrating", "customer_rating", "rating"], 4.0),
        marketing_spend: getNum(["marketingspend", "marketing_spend", "marketing"], 0),
      };
    }).filter(r => r.store_id && r.week_start_date);
  };

  const handleProcessUploads = async () => {
    if (!storesFile || !salesFile) {
      setUploadError("Please select both Store Master and Weekly Sales files to integrate.");
      return;
    }

    setIsProcessing(true);
    setUploadError(null);
    setUploadSuccess(false);

    try {
      const readAsJSON = (file: File): Promise<any[]> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            try {
              const data = e.target?.result;
              const workbook = XLSX.read(data, { type: "binary" });
              const sheetName = workbook.SheetNames[0];
              const sheet = workbook.Sheets[sheetName];
              const json = XLSX.utils.sheet_to_json(sheet);
              resolve(json);
            } catch (err) {
              reject(err);
            }
          };
          reader.onerror = () => reject(new Error("File reading failed"));
          reader.readAsBinaryString(file);
        });
      };

      const rawStores = await readAsJSON(storesFile);
      const rawSales = await readAsJSON(salesFile);

      const mappedStores = mapStoreColumns(rawStores);
      const mappedSales = mapSalesColumns(rawSales);

      if (mappedStores.length === 0) {
        throw new Error("No valid store records found in Store Master. Check that you have a 'store_id' column.");
      }
      if (mappedSales.length === 0) {
        throw new Error("No valid weekly sales rows found. Check that you have 'week_start_date' and 'store_id' columns.");
      }

      onDataLoaded(mappedStores, mappedSales, `${salesFile.name} + ${storesFile.name}`);
      setUploadSuccess(true);
      setStoresFile(null);
      setSalesFile(null);
    } catch (err: any) {
      setUploadError(err.message || "An error occurred while parsing the spreadsheets. Ensure they are valid Excel/CSV files.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Helper to trigger excel download of template data
  const handleDownloadTemplate = (type: "stores" | "sales") => {
    const wb = XLSX.utils.book_new();
    let dataToExport: any[] = [];
    let fileName = "";

    if (type === "stores") {
      dataToExport = SAMPLE_STORES;
      fileName = "store_master_template.xlsx";
    } else {
      dataToExport = generateSampleWeeklySales();
      fileName = "retail_weekly_sales_template.xlsx";
    }

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center space-x-2">
            <FileSpreadsheet className="w-5 h-5 text-sky-700" />
            <span>Retail Data Integration Console</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Current Active Set: <span className="font-bold text-sky-800">{currentSource}</span>
          </p>
        </div>
        
        {/* Template Downloads */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleDownloadTemplate("stores")}
            className="flex items-center space-x-1.5 text-xs text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 px-3 py-1.5 rounded-lg font-bold transition-all shadow-xxs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Store Master Template</span>
          </button>
          <button
            onClick={() => handleDownloadTemplate("sales")}
            className="flex items-center space-x-1.5 text-xs text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 px-3 py-1.5 rounded-lg font-bold transition-all shadow-xxs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Weekly Sales Template</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Store Master Upload */}
        <div className="bg-white border border-dashed border-slate-200 hover:border-sky-300 rounded-xl p-4 transition-colors relative flex flex-col justify-between h-36">
          <input
            type="file"
            ref={storesInputRef}
            onChange={(e) => {
              if (e.target.files?.[0]) {
                setStoresFile(e.target.files[0]);
                setUploadSuccess(false);
              }
            }}
            accept=".xlsx,.xls,.csv"
            className="hidden"
          />
          <div>
            <span className="text-xxs font-bold text-slate-400 uppercase tracking-widest block mb-1">Dataset File #1</span>
            <span className="text-xs font-bold text-slate-800 block">Store Reference Data (store_master.xlsx)</span>
            <p className="text-xxs text-slate-400 mt-1 leading-relaxed">Required fields: store_id, store_name, region, city, store_format.</p>
          </div>
          
          <div className="flex justify-between items-center mt-3">
            {storesFile ? (
              <span className="text-xs bg-sky-50 text-sky-800 font-bold px-2 py-1 rounded truncate max-w-[180px]" title={storesFile.name}>
                ✓ {storesFile.name}
              </span>
            ) : (
              <span className="text-xs text-slate-400 italic">No file selected</span>
            )}
            
            <button
              onClick={() => storesInputRef.current?.click()}
              className="flex items-center space-x-1 text-xs text-sky-700 hover:text-sky-900 font-bold hover:bg-sky-50 p-1.5 rounded-lg transition-colors border border-sky-100"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Browse</span>
            </button>
          </div>
        </div>

        {/* Weekly Sales Upload */}
        <div className="bg-white border border-dashed border-slate-200 hover:border-sky-300 rounded-xl p-4 transition-colors relative flex flex-col justify-between h-36">
          <input
            type="file"
            ref={salesInputRef}
            onChange={(e) => {
              if (e.target.files?.[0]) {
                setSalesFile(e.target.files[0]);
                setUploadSuccess(false);
              }
            }}
            accept=".xlsx,.xls,.csv"
            className="hidden"
          />
          <div>
            <span className="text-xxs font-bold text-slate-400 uppercase tracking-widest block mb-1">Dataset File #2</span>
            <span className="text-xs font-bold text-slate-800 block">Weekly Sales Data (retail_weekly_sales.xlsx)</span>
            <p className="text-xxs text-slate-400 mt-1 leading-relaxed">Required fields: week_start_date, store_id, product_category, gross_sales, discount_amount, net_sales, sales_target, footfall, inventory_on_hand, stockouts, returns_amount.</p>
          </div>
          
          <div className="flex justify-between items-center mt-3">
            {salesFile ? (
              <span className="text-xs bg-sky-50 text-sky-800 font-bold px-2 py-1 rounded truncate max-w-[180px]" title={salesFile.name}>
                ✓ {salesFile.name}
              </span>
            ) : (
              <span className="text-xs text-slate-400 italic">No file selected</span>
            )}
            
            <button
              onClick={() => salesInputRef.current?.click()}
              className="flex items-center space-x-1 text-xs text-sky-700 hover:text-sky-900 font-bold hover:bg-sky-50 p-1.5 rounded-lg transition-colors border border-sky-100"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Browse</span>
            </button>
          </div>
        </div>
      </div>

      {/* Integration Button & Messaging */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-200">
        <div className="flex items-center space-x-2">
          <HelpCircle className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <span className="text-xxs text-slate-400 max-w-sm">
            The intelligent auto-mapper dynamically normalizes column naming variations (e.g., Gross Sales, gross_sales, and gross).
          </span>
        </div>

        <div className="flex items-center space-x-3 flex-shrink-0 self-end">
          {uploadError && (
            <div className="flex items-center space-x-1 text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-lg">
              <AlertTriangle className="w-4 h-4" />
              <span>{uploadError}</span>
            </div>
          )}
          {uploadSuccess && (
            <div className="flex items-center space-x-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg">
              <CheckCircle className="w-4 h-4" />
              <span>Successfully Integrated!</span>
            </div>
          )}

          <button
            onClick={handleProcessUploads}
            disabled={isProcessing || !storesFile || !salesFile}
            className={`flex items-center space-x-2 text-xs font-bold px-4 py-2 rounded-lg transition-all shadow-xs ${
              isProcessing
                ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                : !storesFile || !salesFile
                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-sky-800 hover:bg-sky-900 text-white cursor-pointer hover:shadow-md"
            }`}
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Integrating Datasets...</span>
              </>
            ) : (
              <>
                <FileSpreadsheet className="w-4 h-4" />
                <span>Integrate Custom Data</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
