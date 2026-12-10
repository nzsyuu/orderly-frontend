import { apiClient } from "../../../shared/http/api-client";
import type { ProductRepository } from "./repository";
import { HttpProductRepository } from "./http-product.repository";

export const productRepository: ProductRepository = new HttpProductRepository(
  apiClient,
);
