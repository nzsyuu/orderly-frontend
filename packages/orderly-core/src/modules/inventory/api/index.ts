import { apiClient } from "../../../shared/http/api-client";
import type { InventoryRepository } from "./repository";
import { HttpInventoryRepository } from "./http-inventory.repository";

export const inventoryRepository: InventoryRepository =
  new HttpInventoryRepository(apiClient);
