import "./ProductModal.css";
import type { Product } from "../../types";
import { PRODUCT_OPTIONS, DEFAULT_PRODUCT_OPTIONS } from "../../constants";
import { formatPrice } from "../../utils/formatters";

interface ProductModalProps {
  product: Product | null;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
  onSizeChange: (value: string) => void;
  onColorChange: (value: string) => void;
  onQuantityChange: (value: number) => void;
  onClose: () => void;
  onAddToCart: () => void;
}

export default function ProductModal({
  product,
  selectedSize,
  selectedColor,
  quantity,
  onSizeChange,
  onColorChange,
  onQuantityChange,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  if (!product) return null;

  const options =
    PRODUCT_OPTIONS[product.category] || DEFAULT_PRODUCT_OPTIONS;

  return (
    <div className="product-detail-overlay" onClick={onClose}>
      <div
        className="product-detail-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="product-detail-close" onClick={onClose}>
          ×
        </button>

        <div className="product-detail-image">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} />
          ) : (
            <div className="product-placeholder">⚽</div>
          )}
        </div>

        <div className="product-detail-info">
          <span className="product-category">{product.category}</span>
          <h2>{product.name}</h2>

          <strong className="product-detail-price">
            {formatPrice(product.price)}
          </strong>

          <p className="product-detail-description">
            {product.description}
          </p>

          <p className="product-detail-stock">
            {product.stock > 0
              ? `${product.stock} unidades disponíveis`
              : "Produto indisponível"}
          </p>

          <div className="product-option">
            <label>Tamanho</label>
            <div className="product-option-list">
              {options.sizes.map((size) => (
                <button
                  key={size}
                  className={selectedSize === size ? "selected" : ""}
                  onClick={() => onSizeChange(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="product-option">
            <label>Cor</label>
            <div className="product-option-list">
              {options.colors.map((color) => (
                <button
                  key={color}
                  className={selectedColor === color ? "selected" : ""}
                  onClick={() => onColorChange(color)}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div className="product-detail-quantity">
            <label>Quantidade</label>
            <div className="quantity-selector">
              <button
                onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                onClick={() =>
                  onQuantityChange(Math.min(product.stock, quantity + 1))
                }
                disabled={quantity >= product.stock}
              >
                +
              </button>
            </div>
          </div>

          <button
            className="product-detail-add"
            onClick={onAddToCart}
            disabled={product.stock <= 0}
          >
            Adicionar ao carrinho
          </button>
        </div>
      </div>
    </div>
  );
}
