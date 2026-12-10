import { apiClient } from "../../../shared/http/api-client";
import type { SalesRepository } from "./repository";
import { HttpSalesRepository } from "./http-sales.repository";

export const salesRepository: SalesRepository = new HttpSalesRepository(
  apiClient,
);
