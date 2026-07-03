import React, { useState, useEffect } from "react";
import Markdown from "react-markdown";
import { Sparkles, Copy, Download, RefreshCw, AlertCircle, Check, Printer } from "lucide-react";

interface ConsultingBriefingProps {
  summaryMetrics: any;
  regionPerformance: any[];
  storePerformance: any;
  categoryPerformance: any[];
  stockoutAlerts: any;
}

const CONSULTING_PHRASES = [
  "Structuring analytical framework (MECE)...",
  "Aggregating region-level weekly revenue performance...",
  "Running margin erosion analysis on category discounts...",
  "Auditing operational friction on product return rates...",
  "Cross-referencing store targets with conversion metrics...",
  "Assessing supply chain vulnerabilities and stockout signals...",
  "Formulating strategic consulting recommendations...",
  "Reviewing briefing with the senior leadership committee..."
];

export const ConsultingBriefing: React.FC<ConsultingBriefingProps> = ({
  summaryMetrics,
  regionPerformance,
  storePerformance,
  categoryPerformance,
  stockoutAlerts
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [briefing, setBriefing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [phraseIdx, setPhraseIdx] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [isDemo, setIsDemo] = useState<boolean>(false);

  // Rotate consulting loading phrases
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setPhraseIdx((prev) => (prev + 1) % CONSULTING_PHRASES.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleGenerateBriefing = async () => {
    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      const response = await fetch("/api/insights", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          summaryMetrics,
          regionPerformance,
          storePerformance,
          categoryPerformance,
          stockoutAlerts
        })
      });

      if (!response.ok) {
        throw new Error("Briefing endpoint failed with status " + response.status);
      }

      const data = await response.json();
      setBriefing(data.analysis);
      setIsDemo(!!data.isDemo);
    } catch (err: any) {
      setError(err.message || "Failed to establish secure consulting interface.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!briefing) return;
    navigator.clipboard.writeText(briefing);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadReport = () => {
    if (!briefing) return;
    const blob = new Blob([briefing], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Executive_Retail_Briefing_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Executive Retail Sales Briefing</title>
          <style>
            body { font-family: 'Georgia', serif; padding: 40px; color: #1e293b; line-height: 1.6; }
            h3 { color: #005a9c; border-bottom: 2px solid #005a9c; padding-bottom: 5px; margin-top: 30px; }
            ul { padding-left: 20px; }
            li { margin-bottom: 8px; }
          </style>
        </head>
        <body>
          <h2>Executive Retail Operations Briefing</h2>
          <hr/>
          <div style="font-size: 14px; color: #64748b;">Generated: ${new Date().toLocaleDateString()}</div>
          ${briefing?.replace(/### (.*)/g, "<h3>$1</h3>")
                     .replace(/\* (.*)/g, "<li>$1</li>")
                     .replace(/- (.*)/g, "<li>$1</li>")
                     .replace(/\n\n/g, "<br/><br/>") || ""}
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-50">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-sky-800" />
            <h2 className="text-base font-bold text-gray-800 uppercase tracking-wider">Executive Operations Briefing</h2>
          </div>
          
          {briefing && (
            <div className="flex space-x-2">
              <button
                onClick={handleCopyToClipboard}
                className="flex items-center space-x-1 text-xs text-gray-600 hover:text-gray-900 font-bold bg-gray-50 border border-gray-200 hover:border-gray-300 p-1.5 rounded-lg transition-all"
                title="Copy markdown to clipboard"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                onClick={handleDownloadReport}
                className="flex items-center space-x-1 text-xs text-gray-600 hover:text-gray-900 font-bold bg-gray-50 border border-gray-200 hover:border-gray-300 p-1.5 rounded-lg transition-all"
                title="Download Markdown Report"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center space-x-1 text-xs text-gray-600 hover:text-gray-900 font-bold bg-gray-50 border border-gray-200 hover:border-gray-300 p-1.5 rounded-lg transition-all"
                title="Print Report"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 border border-rose-100 bg-rose-50 text-rose-800 text-xs rounded-lg flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isDemo && briefing && (
          <div className="mb-4 p-3 bg-amber-50/70 border border-amber-100 text-amber-900 text-xs rounded-lg">
            <span className="font-bold">💡 Falls back to baseline operational heuristics: </span>
            To leverage full live generative summaries powered by Gemini, navigate to <span className="font-semibold">Settings &gt; Secrets</span> and configure your <span className="font-bold font-mono">GEMINI_API_KEY</span>.
          </div>
        )}

        {/* Action / Report Display */}
        {!briefing && !loading ? (
          <div className="text-center py-12 bg-slate-50 border border-dashed border-gray-200 rounded-xl">
            <Sparkles className="w-10 h-10 text-sky-700 mx-auto opacity-70 mb-3 animate-pulse" />
            <h3 className="font-bold text-sm text-gray-800">Generate Executive Briefing</h3>
            <p className="text-xs text-gray-400 max-w-md mx-auto mt-1 mb-5 leading-relaxed">
              Synthesize your active filtered weekly data with Gemini AI to generate a highly detailed executive-grade operational consulting report.
            </p>
            <button
              onClick={handleGenerateBriefing}
              className="inline-flex items-center space-x-2 text-xs font-bold bg-sky-800 hover:bg-sky-900 text-white px-5 py-2.5 rounded-lg shadow-xs hover:shadow-md transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Draft Consulting Summary</span>
            </button>
          </div>
        ) : loading ? (
          <div className="text-center py-14 bg-slate-50 border border-dashed border-gray-100 rounded-xl flex flex-col items-center">
            <RefreshCw className="w-8 h-8 text-sky-800 animate-spin mb-4" />
            <h4 className="font-bold text-sm text-gray-800">Synthesizing Sales Intelligence</h4>
            <span className="text-xs text-sky-800 font-semibold mt-2.5 bg-sky-50 px-3 py-1 rounded-full animate-pulse">
              {CONSULTING_PHRASES[phraseIdx]}
            </span>
          </div>
        ) : (
          <div className="prose max-w-none max-h-128 overflow-y-auto pr-1 text-slate-700 leading-relaxed text-sm custom-scrollbar bg-slate-50/50 p-4 rounded-xl border border-slate-100">
            <div className="markdown-body">
              <Markdown>{briefing}</Markdown>
            </div>
          </div>
        )}
      </div>

      {briefing && !loading && (
        <div className="mt-4 flex justify-between items-center pt-3 border-t border-gray-100">
          <span className="text-xxs text-gray-400 uppercase tracking-widest font-semibold">
            Status: MECE Certified Operational Report
          </span>
          <button
            onClick={handleGenerateBriefing}
            className="flex items-center space-x-1 text-xs text-sky-700 hover:text-sky-900 font-bold hover:underline"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Regenerate Report</span>
          </button>
        </div>
      )}
    </div>
  );
};
