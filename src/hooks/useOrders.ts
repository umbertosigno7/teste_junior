
import { useState } from "react";
import { getOrders } from "../services/order.service";
import type { Order } from "../types";

export function useOrders(token: string) {
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  async function loadOrders() {
    if (!token) return;

    try {
      setOrdersLoading(true);
      setOrdersError("");

      const data = await getOrders(token);
      setOrders(data);
    } catch (err) {
      setOrdersError(
        err instanceof Error
          ? err.message
          : "Erro ao carregar pedidos."
      );
    } finally {
      setOrdersLoading(false);
    }
  }

  function openOrders() {
    setOrdersOpen(true);
    loadOrders();
  }

  return {
    ordersOpen,
    setOrdersOpen,
    orders,
    ordersLoading,
    ordersError,
    loadOrders,
    openOrders,
    setOrders,
  };
}
