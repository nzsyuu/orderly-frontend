import type {
  DailyInsights,
  InsightsQuery,
} from "../types/insights";

export interface InsightsRepository {
  get(query: InsightsQuery): Promise<DailyInsights>;
}
