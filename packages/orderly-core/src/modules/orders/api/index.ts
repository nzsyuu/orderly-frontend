import { apiClient } from "../../../shared/http/api-client";
import type { OrdersRepository } from "./repository";
import { HttpOrdersRepository } from "./http-orders.repository";

export const ordersRepository: OrdersRepository = new HttpOrdersRepository(
  apiClient,
);
