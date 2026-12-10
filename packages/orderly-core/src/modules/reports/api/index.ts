import { apiClient } from "../../../shared/http/api-client";
import type { ReportsRepository } from "./repository";
import { HttpReportsRepository } from "./http-reports.repository";

export const reportsRepository: ReportsRepository = new HttpReportsRepository(
  apiClient,
);
