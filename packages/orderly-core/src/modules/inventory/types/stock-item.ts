export type Stock = {
  id: number;
  name: string;
};

export type StockStatus = "ok" | "baixo" | "esgotado";

export type MovementType = "ENTRADA" | "SAIDA" | "PERDA" | "AJUSTE";

export type StockItem = {
  id: number;
  stockId: number;
  name: string;
  category: string;
  unit: string;
  currentQuantity: number;
  minimumStock: number;
  unitCost: number;
  active: boolean;
};

export type ListStockItemsParams = {
  page?: number;
  size?: number;
  name?: string;
  category?: string;
  active?: boolean;
};

export type PagedResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  isFirst: boolean;
  last: boolean;
};

export type CreateStockInput = {
  name: string;
};

export type CreateStockItemInput = {
  name: string;
  category: string;
  unit: string;
  currentQuantity: number;
  minimumStock: number;
  unitCost: number;
  active?: boolean;
};

export type UpdateStockItemInput = {
  name?: string;
  category?: string;
  minimumStock?: number;
  unitCost?: number;
  active?: boolean;
};

export type RegisterMovementInput = {
  type: MovementType;
  quantity: number;
  reason: string;
  expiresAt?: string;
};

export type StockLot = {
  lotId: number;
  stockItemId: number;
  quantity: number;
  /** `null` quando o lote não tem validade (itens não perecíveis). */
  expiresAt: string | null;
  receivedAt: string;
  daysUntilExpiry: number | null;
};

export type LotExpiryStatus = "expired" | "critical" | "ok";

export function statusOfItem(item: StockItem): StockStatus {
  if (item.currentQuantity <= 0) return "esgotado";
  if (item.currentQuantity <= item.minimumStock) return "baixo";
  return "ok";
}

export function statusOfLot(daysUntilExpiry: number | null): LotExpiryStatus {
  if (daysUntilExpiry === null) return "ok";
  if (daysUntilExpiry < 0) return "expired";
  if (daysUntilExpiry <= 3) return "critical";
  return "ok";
}
