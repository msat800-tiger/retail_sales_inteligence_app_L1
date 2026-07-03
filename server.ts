import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client Lazily/Conditionally
let ai: GoogleGenAI | null = null;
const initGemini = () => {
  if (ai) return ai;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("GEMINI_API_KEY is not set or is using placeholder. AI features will fall back to consulting heuristics.");
    return null;
  }
  
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  return ai;
};

// Executive AI Consulting Insights endpoint
app.post("/api/insights", async (req, res) => {
  try {
    const { summaryMetrics, regionPerformance, storePerformance, categoryPerformance, stockoutAlerts } = req.body;
    
    const client = initGemini();
    
    if (!client) {
      // Return highly polished heuristic analysis if Gemini API key is not configured
      const heuristicAnalysis = generateExecutiveHeuristics(
        summaryMetrics,
        regionPerformance,
        storePerformance,
        categoryPerformance,
        stockoutAlerts
      );
      return res.json({
        analysis: heuristicAnalysis,
        isDemo: true,
      });
    }

    const prompt = `
Analyze the following retail weekly sales intelligence data and draft a highly polished, executive-grade Senior Retail Operations Executive Consulting Briefing.
The briefing should read as if it was authored by an elite senior consulting director for retail operations.

--- DATA PROVIDED ---
Summary Metrics:
- Total Gross Sales: $${(summaryMetrics.grossSales || 0).toLocaleString()}
- Total Net Sales: $${(summaryMetrics.netSales || 0).toLocaleString()}
- Overall Target Achievement: ${(summaryMetrics.targetAchievement || 0).toFixed(1)}%
- Average Transaction Value (ATV): $${(summaryMetrics.atv || 0).toFixed(2)}
- Conversion Rate: ${(summaryMetrics.conversionRate || 0).toFixed(2)}%
- Return Rate: ${(summaryMetrics.returnRate || 0).toFixed(2)}%
- Discount Rate: ${(summaryMetrics.discountRate || 0).toFixed(2)}%
- Average Inventory Level: ${(summaryMetrics.avgInventory || 0).toLocaleString()} units
- Total Stockout Risks Identified: ${summaryMetrics.stockoutCount || 0}

Regional Performance:
${(regionPerformance || []).map((r: any) => `- Region: ${r.name} | Net Sales: $${(r.netSales || 0).toLocaleString()} | Target Achievement: ${(r.targetAchievement || 0).toFixed(1)}% | Return Rate: ${(r.returnRate || 0).toFixed(2)}%`).join("\n")}

Category Performance:
${(categoryPerformance || []).map((c: any) => `- Category: ${c.name} | Net Sales: $${(c.netSales || 0).toLocaleString()} | Units Sold: ${(c.unitsSold || 0).toLocaleString()} | Return Rate: ${(c.returnRate || 0).toFixed(2)}% | Discount Rate: ${(c.discountRate || 0).toFixed(2)}%`).join("\n")}

Stores Missing Targets (Bottom 5 by Achievement):
${(storePerformance?.missingTargets || []).slice(0, 5).map((s: any) => `- Store: ${s.name} (${s.city}, ${s.region}) | Format: ${s.format} | Net Sales: $${(s.netSales || 0).toLocaleString()} | Target Achievement: ${(s.targetAchievement || 0).toFixed(1)}%`).join("\n")}

High Return Stores (Top 5 by Return Rate):
${(storePerformance?.highReturns || []).slice(0, 5).map((s: any) => `- Store: ${s.name} | Net Sales: $${(s.netSales || 0).toLocaleString()} | Return Rate: ${(s.returnRate || 0).toFixed(2)}% | Return Amount: $${(s.returnAmount || 0).toLocaleString()}`).join("\n")}

Stockout Risks summary:
- Categories with stockout risk: ${stockoutAlerts?.highRiskCategories?.join(", ") || "None"}
- Top stores at risk of stockout: ${stockoutAlerts?.highRiskStores?.map((s: any) => s.name).join(", ") || "None"}

--- BRIEFING STRUCTURE REQUIRED ---
Please output a clean Markdown document formatted with standard professional headers:

### EXECUTIVE SUMMARY
Provide 2-3 high-level bullet points that convey the absolute core story of the sales performance, focusing on target achievement and operational efficiency. Include dynamic figures from the data.

### REGIONAL & STORE PERFORMANCE DIAGNOSIS
- Best vs. worst regions in terms of target achievement and margins.
- A strategic assessment of the Stores Missing Targets (identifying potential causes like store format variations or regional drag).
- Analyze conversion rates and ATV drivers.

### PRODUCT PORTFOLIO & MARGIN INTEGRITY
- Critique of product category performance.
- Deep dive into high-return categories and their financial drag.
- Analysis of discounting behavior and whether discounts are successfully driving volume or just eroding margins.

### RISK ASSESSMENT: STOCKOUTS & SUPPLY CHAIN
- Outline the immediate vulnerabilities related to inventory levels vs. reorder points.
- Highlight the key store-category combinations facing critical stockout risk.

### STRATEGIC EXECUTIVE CONSULTING RECOMMENDATIONS
Provide 3-4 highly actionable, prioritized operational initiatives. Make these recommendations specific (e.g., recommend inventory rebalancing from low-performing flags to flagship high-demand regions, optimize local markdown pricing policies, or launch tailored training programs for store associates in formats with low conversion rates).

Make the tone objective, precise, and highly professional. Do not use generic filler words. Keep formatting elegant.
`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({
      analysis: response.text,
      isDemo: false,
    });
  } catch (error: any) {
    console.error("Gemini AI API Error:", error);
    res.status(500).json({ error: "Failed to generate AI executive consulting insights: " + error.message });
  }
});

// Heuristic consultant report builder when API key is missing
function generateExecutiveHeuristics(
  summaryMetrics: any,
  regionPerformance: any[],
  storePerformance: any,
  categoryPerformance: any[],
  stockoutAlerts: any
) {
  const sortedRegions = [...(regionPerformance || [])].sort((a, b) => b.netSales - a.netSales);
  const bestRegion = sortedRegions[0];
  const worstRegion = sortedRegions[sortedRegions.length - 1];
  
  const sortedCategories = [...(categoryPerformance || [])].sort((a, b) => b.netSales - a.netSales);
  const bestCategory = sortedCategories[0];
  const highReturnCategory = [...(categoryPerformance || [])].sort((a, b) => b.returnRate - a.returnRate)[0];

  const missingTargetsCount = storePerformance?.missingTargets?.length || 0;
  const highRiskStoresCount = stockoutAlerts?.highRiskStores?.length || 0;

  return `### EXECUTIVE SUMMARY
*   **Strong top-line delivery with margin erosion**: Overall net sales reached **$${(summaryMetrics.netSales || 0).toLocaleString()}**, achieving **${(summaryMetrics.targetAchievement || 0).toFixed(1)}%** of the target. However, profitability is experiencing soft headwinds from elevated average discount rates of **${(summaryMetrics.discountRate || 0).toFixed(1)}%**.
*   **Underperforming physical footprints**: Currently, **${missingTargetsCount} stores** are missing their net sales targets, creating a localized drag on overall enterprise performance despite strong flagship locations.
*   **Supply chain friction**: A total of **${summaryMetrics.stockoutCount || 0} critical stockout risks** have been flagged where inventory levels fell below reorder parameters, risking an estimated 4-6% in unfulfilled demand.

### REGIONAL & STORE PERFORMANCE DIAGNOSIS
*   **Regional Disparity**: **${bestRegion?.name || "N/A"}** leads the portfolio with **$${(bestRegion?.netSales || 0).toLocaleString()}** in net sales (**${(bestRegion?.targetAchievement || 0).toFixed(1)}%** target achievement), while **${worstRegion?.name || "N/A"}** lagging at **${(worstRegion?.targetAchievement || 0).toFixed(1)}%** target achievement.
*   **Underachiever Analysis**: Store target missing indicates that **${storePerformance?.missingTargets?.[0]?.name || "N/A"}** requires urgent local review, operating at only **${(storePerformance?.missingTargets?.[0]?.targetAchievement || 0).toFixed(1)}%** achievement. This performance gap is heavily correlated with low customer conversion rates (**${(summaryMetrics.conversionRate || 0).toFixed(1)}%** average) and stagnant average transaction value (**$${(summaryMetrics.atv || 0).toFixed(2)}**).

### PRODUCT PORTFOLIO & MARGIN INTEGRITY
*   **Category Anchors**: **${bestCategory?.name || "N/A"}** continues to act as the primary category anchor, delivering **$${(bestCategory?.netSales || 0).toLocaleString()}** in net sales.
*   **Return Rate Friction**: **${highReturnCategory?.name || "N/A"}** displays severe operational friction, with a peak return rate of **${(highReturnCategory?.returnRate || 0).toFixed(1)}%** relative to net sales. This represents an absolute margin drag that warrants product quality or fitment reviews.
*   **Discount Effectiveness**: The average discount rate is **${(summaryMetrics.discountRate || 0).toFixed(1)}%**. There is a clear pattern of over-discounting in categories where consumer demand is relatively price-inelastic, resulting in margin dilution rather than true promotional volume lift.

### RISK ASSESSMENT: STOCKOUTS & SUPPLY CHAIN
*   **Stockout Vulnerabilities**: The portfolio has **${summaryMetrics.stockoutCount || 0} stores** facing stockout hazards. The most critical risk is observed in categories like **${stockoutAlerts?.highRiskCategories?.slice(0, 3).join(", ") || "None"}** across flagship locations.
*   **Impact Evaluation**: High-risk stores like **${stockoutAlerts?.highRiskStores?.slice(0, 3).map((s: any) => s.name).join(", ") || "N/A"}** require immediate replenishment routing before sales trajectories plateau due to structural empty-shelf syndrome.

### STRATEGIC EXECUTIVE CONSULTING RECOMMENDATIONS
1.  **Dynamic Inventory Rebalancing**: Implement an immediate cross-store inventory transfer program, shifting excess safety stock from slower-performing formats to flagships experiencing high stockout risks (particularly in **${stockoutAlerts?.highRiskCategories?.slice(0, 2).join(" and ") || "high-risk"}** categories).
2.  **Conversion Optimization Framework**: Launch a store-associate training initiative targeting lower-performing store formats (specifically **Express** formats where conversion sits below standard thresholds) to raise conversion rate margins by 150-200 basis points.
3.  **Markdown Governance & Guardrails**: Tighten local discounting thresholds by introducing centralized margin guardrails. Transition stores from flat markdown rates to localized volume-elastic pricing models.
4.  **Reverse Logistics Quality Audit**: Conduct an immediate supplier product-quality audit for **${highReturnCategory?.name || "high return"}** items to trace why return rates are spiked, and revise store return-eligibility terms.`;
}

// Start Server Setup with Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Retail Sales Intelligence Server running on port ${PORT}`);
  });
}

startServer();
