import type {
  ReportPeriodParams,
  SalesReport,
  StockReport,
} from "../types/report";

export interface ReportsRepository {
  sales(params: ReportPeriodParams): Promise<SalesReport>;
  stock(params: ReportPeriodParams): Promise<StockReport>;
}
