import { apiClient } from "../../../shared/http/api-client";
import type { StoreRepository } from "./repository";
import { HttpStoreRepository } from "./http-store.repository";

export const storeRepository: StoreRepository = new HttpStoreRepository(
  apiClient,
);
