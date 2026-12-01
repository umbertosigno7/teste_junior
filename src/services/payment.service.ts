import { apiFetch, parseResponse } from "./api";
import type { PaymentInfo } from "../types";

interface PaymentResponse {
  transaction: {
    amount: number;
    status: string;
  };
  gateway?: {
    pix_code?: string;
  };
}

export async function createPayment(
  orderId: string,
  token: string
): Promise<PaymentInfo> {
  const response = await apiFetch(
    `/orders/${orderId}/payment`,
    {
      method: "POST",
    },
    token
  );

  const data = await parseResponse<PaymentResponse>(response);

  return {
    orderId,
    amount: Number(data.transaction.amount),
    pixCode: data.gateway?.pix_code || "",
    status: data.transaction.status,
  };
}

export async function simulatePayment(
  orderId: string,
  action: "approve" | "decline",
  token: string
) {
  const response = await apiFetch(
    `/orders/${orderId}/payment/simulate/${action}`,
    {
      method: "POST",
    },
    token
  );

  return parseResponse<{
    transaction?: {
      status?: string;
    };
  }>(response);
}