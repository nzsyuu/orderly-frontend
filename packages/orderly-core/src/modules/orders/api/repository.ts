import type { Order } from "../types/order";

export interface OrdersRepository {
  listMine(): Promise<Order[]>;
  getById(saleId: string): Promise<Order>;
  cancel(saleId: string): Promise<void>;
  confirmDelivery(saleId: string): Promise<void>;
}
