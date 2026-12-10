import type {
  CheckoutInput,
  SaleResponse,
  FreightResult,
} from "../types/checkout";

export interface CheckoutRepository {
  getFreight(addressId: string): Promise<FreightResult>;
  checkout(input: CheckoutInput): Promise<SaleResponse>;
}
