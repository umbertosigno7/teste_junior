import { apiFetch, parseResponse } from "./api";
import type { Order } from "../types";

interface CreateOrderItem {
  productId: string;
  quantity: number;
}

interface OrdersResponse {
  orders?: Order[];
  data?: Order[];
}

export async function getOrders(token: string): Promise<Order[]> {
  const response = await apiFetch("/orders", {}, token);
  const data = await parseResponse<Order[] | OrdersResponse>(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data.orders)) return data.orders;
  if (Array.isArray(data.data)) return data.data;

  return [];
}

export async function createOrder(
  items: CreateOrderItem[],
  token: string
): Promise<Order> {
  const response = await apiFetch(
    "/orders",
    {
      method: "POST",
      body: JSON.stringify({ items }),
    },
    token
  );

  return parseResponse<Order>(response);
}