import "./OrdersModal.css";
import type { Order } from "../../types";
import { formatDate, formatPrice } from "../../utils/formatters";

interface OrdersModalProps {
  isOpen: boolean;
  orders: Order[];
  loading: boolean;
  error: string;
  onClose: () => void;
  onRetry: () => void;
  onRefresh: () => void;
}

export default function OrdersModal({
  isOpen,
  orders,
  loading,
  error,
  onClose,
  onRetry,
  onRefresh,
}: OrdersModalProps) {
  if (!isOpen) return null;

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div
        className="cart-modal orders-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-modal-header">
          <h2>Meus pedidos</h2>
          <button onClick={onClose}>×</button>
        </div>

        <div className="orders-header">
          <button onClick={onRefresh} disabled={loading}>
            Atualizar
          </button>
        </div>

        {loading ? (
          <p>Carregando pedidos...</p>
        ) : error ? (
          <div className="feedback error">
            <p>{error}</p>
            <button onClick={onRetry}>Tentar novamente</button>
          </div>
        ) : orders.length === 0 ? (
          <div className="cart-empty">
            <span>📦</span>
            <h3>Nenhum pedido encontrado</h3>
            <p>Seus pedidos aparecerão aqui.</p>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const status =
                order.transaction?.status || order.status || "PENDING";

              return (
                <div className="order-card" key={order.id}>
                  <div className="order-card-header">
                    <div>
                      <strong>Pedido #{order.id.slice(0, 8)}</strong>
                      <p>{formatDate(order.createdAt)}</p>
                    </div>

                    <span
                      className={`order-status ${status.toLowerCase()}`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="order-products">
                    {order.items?.map((item, index) => (
                      <div key={item.id || index}>
                        <span>
                          {item.product?.name || "Produto"} ×{" "}
                          {item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="order-total">
                    <span>Total</span>
                    <strong>
                      {formatPrice(
                        order.transaction?.amount ??
                          order.totalAmount ??
                          order.total ??
                          0
                      )}
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
