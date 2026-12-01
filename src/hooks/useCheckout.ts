
import { useState } from "react";
import {
  createOrder,
} from "../services/order.service";
import {
  createPayment,
  simulatePayment,
} from "../services/payment.service";
import type { CartItem, PaymentInfo } from "../types";

interface UseCheckoutProps {
  token: string;
  cart: CartItem[];
  setCart: (cart: CartItem[]) => void;
  loadOrders: () => Promise<void>;
  showNotification: (title: string, message: string) => void;
}

export function useCheckout({
  token,
  cart,
  setCart,
  loadOrders,
  showNotification,
}: UseCheckoutProps) {
  const [paymentInfo, setPaymentInfo] =
    useState<PaymentInfo | null>(null);

  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [paymentActionLoading, setPaymentActionLoading] =
    useState(false);

  const [pendingOrderId, setPendingOrderId] = useState("");

  async function handleCheckout() {
    if (!token) return;

    if (cart.length === 0 || checkoutLoading) return;

    try {
      setCheckoutLoading(true);

      let orderId = pendingOrderId;

      if (!orderId) {
        const groupedItems = cart.reduce(
          (items, item) => {
            const existing = items.find(
              (entry) => entry.productId === item.product.id
            );

            if (existing) {
              existing.quantity += item.quantity;
            } else {
              items.push({
                productId: item.product.id,
                quantity: item.quantity,
              });
            }

            return items;
          },
          [] as { productId: string; quantity: number }[]
        );

        const order = await createOrder(groupedItems, token);

        orderId = order.id;
        setPendingOrderId(orderId);
      }

      const payment = await createPayment(orderId, token);

      setPaymentInfo(payment);
      setPendingOrderId("");
      setCart([]);
    } catch (err) {
      showNotification(
        "Erro no checkout",
        err instanceof Error
          ? err.message
          : "Não foi possível iniciar o pagamento."
      );
    } finally {
      setCheckoutLoading(false);
    }
  }

  async function handlePaymentSimulation(
    action: "approve" | "decline"
  ) {
    if (!paymentInfo || paymentActionLoading) return;

    try {
      setPaymentActionLoading(true);

      const result = await simulatePayment(
        paymentInfo.orderId,
        action,
        token
      );

      const newStatus =
        result.transaction?.status || paymentInfo.status;

      setPaymentInfo({
        ...paymentInfo,
        status: newStatus,
      });

      await loadOrders();

      showNotification(
        action === "approve"
          ? "Pagamento aprovado"
          : "Pagamento recusado",
        action === "approve"
          ? "O pagamento foi aprovado com sucesso."
          : "O pagamento foi recusado no ambiente de testes."
      );
    } catch (err) {
      showNotification(
        "Erro no pagamento",
        err instanceof Error
          ? err.message
          : "Não foi possível simular o pagamento."
      );
    } finally {
      setPaymentActionLoading(false);
    }
  }

  return {
    paymentInfo,
    setPaymentInfo,
    checkoutLoading,
    paymentActionLoading,
    handleCheckout,
    handlePaymentSimulation,
    pendingOrderId,
  };
}
