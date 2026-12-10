import { apiClient } from "../../../shared/http/api-client";
import type { InsightsRepository } from "./repository";
import { HttpInsightsRepository } from "./http-insights.repository";

export const insightsRepository: InsightsRepository =
  new HttpInsightsRepository(apiClient);
