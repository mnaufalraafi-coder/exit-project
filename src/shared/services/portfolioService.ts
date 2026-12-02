import portfolioRaw from "@/src/db/mock/portfolio.json";
import overviewRaw from "@/src/db/mock/overview.json";
import type { PortfolioStats, CompositionItem } from "@/src/shared/types/portfolio";
import type { OverviewPerformance } from "./overviewService";

export interface PortfolioViewData {
  stats: PortfolioStats;
  composition: CompositionItem[];
  performance: OverviewPerformance;
}

export const portfolioService = {
  async getPortfolio(): Promise<PortfolioViewData> {
    await new Promise((resolve) => setTimeout(resolve, 180));
    const perf = (overviewRaw as { performance: OverviewPerformance }).performance;
    return {
      stats: portfolioRaw.stats,
      composition: portfolioRaw.composition,
      performance: perf,
    };
  },
};
