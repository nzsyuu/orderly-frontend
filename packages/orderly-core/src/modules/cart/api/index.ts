import { apiClient } from "../../../shared/http/api-client";
import type { CartRepository } from "./repository";
import { HttpCartRepository } from "./http-cart.repository";

export const cartRepository: CartRepository = new HttpCartRepository(apiClient);
