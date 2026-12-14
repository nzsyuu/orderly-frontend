import { OrderTrackingPage } from "@orderly/core";

export default async function PedidoRoute({
  params,
  searchParams,
}: PageProps<"/pedidos/[saleId]">) {
  const { saleId } = await params;
  const { novo } = await searchParams;
  return <OrderTrackingPage saleId={saleId} isNew={novo === "1"} />;
}
