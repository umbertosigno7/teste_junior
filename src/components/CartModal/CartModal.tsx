import "./CartModal.css";
import type { CartItem } from "../../types";
import { formatPrice } from "../../utils/formatters";

interface CartModalProps {
  items: CartItem[];
  total: number;
  onClose: () => void;
  onIncrease: (item: CartItem) => void;
  onDecrease: (item: CartItem) => void;
  onCheckout: () => void;
  loading?: boolean;
}

export default function CartModal({
  items,
  total,
  onClose,
  onIncrease,
  onDecrease,
  onCheckout,
  loading = false,
}: CartModalProps) {
  return (
    <div className="cart-overlay" onClick={onClose}>
      <div
        className="cart-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-modal-header">
          <h2>Meu carrinho</h2>
          <button onClick={onClose}>×</button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <span>🛒</span>
            <h3>Seu carrinho está vazio</h3>
            <p>Adicione produtos para continuar.</p>
            <button
              className="cart-continue-button"
              onClick={onClose}
            >
              Continuar comprando
            </button>
          </div>
        ) : (
          <>
            <div className="cart-modal-items">
              {items.map((item) => (
                <div
                  className="cart-modal-item"
                  key={`${item.product.id}-${item.size}-${item.color}`}
                >
                  <div className="cart-modal-image">
                    {item.product.imageUrl ? (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                      />
                    ) : (
                      <span>⚽</span>
                    )}
                  </div>

                  <div className="cart-modal-info">
                    <h3>{item.product.name}</h3>
                    <p>
                      Tamanho: {item.size} | Cor: {item.color}
                    </p>
                    <strong>{formatPrice(item.product.price)}</strong>

                    <div className="cart-modal-actions">
                      <div className="cart-quantity-control">
                        <button
                          className="cart-quantity-button"
                          onClick={() => onDecrease(item)}
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          className="cart-quantity-button"
                          onClick={() => onIncrease(item)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-modal-footer">
              <button
                className="cart-continue-button"
                onClick={onClose}
              >
                Continuar comprando
              </button>

              <div className="cart-modal-total">
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              <button
                className="checkout-button"
                onClick={onCheckout}
                disabled={loading}
              >
                {loading ? "Processando..." : "Finalizar compra"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
