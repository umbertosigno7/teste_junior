const GATEWAY_URL = process.env.GATEWAY_BASE_URL;
const GATEWAY_TOKEN = process.env.GATEWAY_TOKEN;

interface PaymentData {
  amount: number;
  orderId: string;
  method: "pix";
}

export async function createPayment(data: PaymentData) {
  if (!GATEWAY_URL || !GATEWAY_TOKEN) {
    throw new Error("Configurações do gateway não encontradas.");
  }

  const response = await fetch(`${GATEWAY_URL}/payments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GATEWAY_TOKEN}`,
    },
    body: JSON.stringify({
      amount: data.amount,
      currency: "BRL",
      reference: data.orderId,
      method: data.method,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error("Erro ao criar pagamento no gateway.");
  }

  return result;
}

export async function getPaymentById(externalId: string) {
  if (!GATEWAY_URL || !GATEWAY_TOKEN) {
    throw new Error("Configurações do gateway não encontradas.");
  }

  const response = await fetch(
    `${GATEWAY_URL}/payments/${externalId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${GATEWAY_TOKEN}`,
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error("Erro ao consultar pagamento no gateway.");
  }

  return result;
}

type PaymentAction = "approve" | "decline" | "cancel" | "expire";

export async function simulatePaymentAction(
  externalId: string,
  action: PaymentAction
) {
  if (!GATEWAY_URL || !GATEWAY_TOKEN) {
    throw new Error("Configurações do gateway não encontradas.");
  }

  const response = await fetch(
    `${GATEWAY_URL}/payments/${externalId}/${action}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GATEWAY_TOKEN}`,
        "Content-Type": "application/json",
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error("Erro ao simular ação no gateway.");
  }

  return result;
}