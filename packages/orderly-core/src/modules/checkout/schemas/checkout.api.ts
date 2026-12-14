import { z } from "zod";
import type {
  SaleResponse,
  FreightResult,
} from "../types/checkout";
import type { SaleStatus } from "../../sales/types/sale";

const saleItemSchema = z.object({
  productId: z.coerce.number(),
  quantity: z.coerce.number(),
  unitPrice: z.coerce.number(),
  subtotal: z.coerce.number(),
});

const saleResponseSchema = z
  .object({
    saleId: z.string(),
    date: z.string(),
    status: z.string(),
    totalAmount: z.coerce.number(),
    observation: z.string().nullable().default(""),
    items: z.array(saleItemSchema).default([]),
    userId: z.string(),
    deliveryFee: z.coerce.number(),
    deliveryStreet: z.string(),
    deliveryNumber: z.string(),
    deliveryNeighborhood: z.string(),
    deliveryCity: z.string(),
    deliveryState: z
      .string()
      .nullish()
      .transform((v) => v ?? null),
    deliveryZipCode: z.string(),
  })
  .passthrough();

const freightSchema = z.object({
  deliveryFee: z.coerce.number(),
});

export function parseSaleResponse(data: unknown): SaleResponse {
  const parsed = saleResponseSchema.parse(data);
  return {
    saleId: parsed.saleId,
    date: parsed.date,
    status: parsed.status as SaleStatus,
    totalAmount: parsed.totalAmount,
    observation: parsed.observation ?? "",
    items: parsed.items,
    userId: parsed.userId,
    deliveryFee: parsed.deliveryFee,
    deliveryStreet: parsed.deliveryStreet,
    deliveryNumber: parsed.deliveryNumber,
    deliveryNeighborhood: parsed.deliveryNeighborhood,
    deliveryCity: parsed.deliveryCity,
    deliveryState: parsed.deliveryState,
    deliveryZipCode: parsed.deliveryZipCode,
  };
}

export function parseFreight(data: unknown): FreightResult {
  return freightSchema.parse(data);
}
