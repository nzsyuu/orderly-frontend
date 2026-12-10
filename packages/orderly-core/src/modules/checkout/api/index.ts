import { apiClient } from "../../../shared/http/api-client";
import type { CheckoutRepository } from "./repository";
import { HttpCheckoutRepository } from "./http-checkout.repository";

export const checkoutRepository: CheckoutRepository =
  new HttpCheckoutRepository(apiClient);
