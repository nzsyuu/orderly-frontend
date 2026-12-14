import type { SaleStatus } from "../../sales/types/sale";

export type CheckoutInput = {
  shoppingCartId: string;
  addressId: string;
  observation: string;
};

export type SaleItem = {
  productId: number;
  quantity: number;
  unitPrice: number;
  subtotal: number;
};

export type SaleResponse = {
  saleId: string;
  date: string;
  status: SaleStatus;
  totalAmount: number;
  observation: string;
  items: SaleItem[];
  userId: string;
  deliveryFee: number;
  deliveryStreet: string;
  deliveryNumber: string;
  deliveryNeighborhood: string;
  deliveryCity: string;
  deliveryState: string | null;
  deliveryZipCode: string;
};

export type FreightResult = {
  deliveryFee: number;
};
