import "./PaymentModal.css";
import { useState } from "react";
import type { PaymentInfo } from "../../types";
import { formatPrice } from "../../utils/formatters";

interface PaymentModalProps {
  paymentInfo: PaymentInfo | null;
  loading: boolean;
  onClose: () => void;
  onSimulatePayment: (action: "approve" | "decline") => void;
}

export default function PaymentModal({
  paymentInfo,
  loading,
  onClose,
  onSimulatePayment,
}: PaymentModalProps) {
  const [copied, setCopied] = useState(false);

  if (!paymentInfo) return null;

  const status = paymentInfo.status.toUpperCase();

  async function copyPixCode() {
    if (!paymentInfo.pixCode) return;

    try {
      await navigator.clipboard.writeText(paymentInfo.pixCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="notification-overlay" onClick={onClose}>
      <div
        className="notification-modal payment-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose}>
          ×
        </button>

        <div className="notification-icon">▣</div>

        <h2>Pagamento PIX</h2>
        <p>Pedido #{paymentInfo.orderId.slice(0, 8)}</p>

        <div className="payment-content">
          <div className="payment-amount">
            <span>Valor do pedido</span>
            <strong>{formatPrice(paymentInfo.amount)}</strong>
          </div>

          <div className="pix-code">
            <label>Código PIX</label>
            <textarea
              readOnly
              value={paymentInfo.pixCode || "Código PIX não disponível"}
            />
            <button onClick={copyPixCode} disabled={!paymentInfo.pixCode}>
              {copied ? "Copiado!" : "Copiar código"}
            </button>
          </div>

          <div className="payment-status">
            Status: <strong>{status}</strong>
          </div>

          <div className="payment-dev-warning">
            <strong>Ambiente de testes</strong>
            <p>
              Utilize os botões abaixo para simular o resultado do
              pagamento. Nenhuma cobrança real será realizada.
            </p>
          </div>

          {status === "PENDING" ? (
            <div className="payment-simulation-actions">
              <button
                className="payment-approve-button"
                onClick={() => onSimulatePayment("approve")}
                disabled={loading}
              >
                Aprovar pagamento
              </button>

              <button
                className="payment-decline-button"
                onClick={() => onSimulatePayment("decline")}
                disabled={loading}
              >
                Recusar pagamento
              </button>
            </div>
          ) : (
            <div
              className={
                status === "APPROVED"
                  ? "payment-result-success"
                  : "payment-result-error"
              }
            >
              {status === "APPROVED"
                ? "Pagamento aprovado!"
                : "Pagamento não aprovado."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
