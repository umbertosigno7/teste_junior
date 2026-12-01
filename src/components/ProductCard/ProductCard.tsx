import type { KeyboardEvent, MouseEvent } from "react";
import type { Product } from "../../types";
import { formatPrice } from "../../utils/formatters";

interface ProductCardProps {
  product: Product;
  onClick: (product: Product) => void;
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick(product);
    }
  };

  const handleDetailsClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onClick(product);
  };

  return (
    <article
      className="product-card clickable-product"
      onClick={() => onClick(product)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      <div className="product-image">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} />
        ) : (
          <span>⚽</span>
        )}
        {product.stock <= 0 && <span className="stock-label">ESGOTADO</span>}
      </div>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="product-bottom">
          <strong>{formatPrice(product.price)}</strong>
          <button disabled={product.stock <= 0} onClick={handleDetailsClick}>
            {product.stock > 0 ? "VER DETALHES +" : "INDISPONÍVEL"}
          </button>
        </div>
      </div>
    </article>
  );
}
