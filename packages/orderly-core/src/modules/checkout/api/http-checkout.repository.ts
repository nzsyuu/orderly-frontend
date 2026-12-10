import type { AxiosInstance } from "axios";
import type { CheckoutRepository } from "./repository";
import type {
  CheckoutInput,
  SaleResponse,
  FreightResult,
} from "../types/checkout";
import {
  parseSaleResponse,
  parseFreight,
} from "../schemas/checkout.api";

export class HttpCheckoutRepository implements CheckoutRepository {
  constructor(private readonly http: AxiosInstance) {}

  async getFreight(addressId: string): Promise<FreightResult> {
    const { data } = await this.http.get("/api/sales/freight", {
      params: { addressId },
    });
    return parseFreight(data);
  }

  async checkout(input: CheckoutInput): Promise<SaleResponse> {
    const { data } = await this.http.post("/api/sales/checkout", input);
    return parseSaleResponse(data);
  }
}
