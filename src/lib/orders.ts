export type OrderStatus = "analysis" | "awaiting_payment" | "paid" | "refused";
export const ORDER_STATUS: Record<OrderStatus, string> = {
  analysis: "Em análise",
  awaiting_payment: "Aguardando pagamento",
  paid: "Pago",
  refused: "Recusado",
};
export type OrderItem = {
  id: string;
  product_id: string | null;
  product_name: string;
  unit_price_cents: number;
  quantity: number;
  selling_unit?: "un" | "kg";
};
export type Order = {
  id: string;
  user_id: string | null;
  request_id: string;
  customer_phone: string;
  status: OrderStatus;
  fulfillment: "pickup" | "delivery";
  address: string | null;
  desired_date: string;
  subtotal_cents: number;
  delivery_fee_cents: number;
  estimated_total_cents: number;
  final_total_cents: number | null;
  created_at: string;
  order_items: OrderItem[];
};
export function displayDate(date: string) {
  return date.split("-").reverse().join("/");
}
