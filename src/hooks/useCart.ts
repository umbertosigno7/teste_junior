
import { useEffect, useState } from "react";
import type { Product, CartItem } from "../types";
import {
  PRODUCT_OPTIONS,
  DEFAULT_PRODUCT_OPTIONS,
} from "../constants";

export function useCart(
  showNotification: (title: string, message: string) => void
) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartAlert, setCartAlert] = useState("");

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  useEffect(() => {
    if (!cartAlert) return;

    const timer = setTimeout(() => setCartAlert(""), 2500);

    return () => clearTimeout(timer);
  }, [cartAlert]);

  function openProduct(product: Product) {
    const options =
      PRODUCT_OPTIONS[product.category] || DEFAULT_PRODUCT_OPTIONS;

    setSelectedProduct(product);
    setSelectedSize(options.sizes[0]);
    setSelectedColor(options.colors[0]);
    setSelectedQuantity(1);
  }

  function addToCart() {
    if (!selectedProduct || selectedQuantity < 1) return;

    const totalProductQuantity = cart
      .filter((item) => item.product.id === selectedProduct.id)
      .reduce((total, item) => total + item.quantity, 0);

    if (totalProductQuantity + selectedQuantity > selectedProduct.stock) {
      showNotification(
        "Estoque insuficiente",
        "A quantidade solicitada ultrapassa o estoque disponível."
      );
      return;
    }

    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) =>
          item.product.id === selectedProduct.id &&
          item.size === selectedSize &&
          item.color === selectedColor
      );

      if (existingItem) {
        return currentCart.map((item) =>
          item === existingItem
            ? { ...item, quantity: item.quantity + selectedQuantity }
            : item
        );
      }

      return [
        ...currentCart,
        {
          product: selectedProduct,
          quantity: selectedQuantity,
          size: selectedSize,
          color: selectedColor,
        },
      ];
    });

    setCartAlert(`${selectedProduct.name} adicionado ao carrinho!`);
    setSelectedProduct(null);
  }

  function increaseCartItem(itemToUpdate: CartItem) {
    const totalProductQuantity = cart
      .filter((item) => item.product.id === itemToUpdate.product.id)
      .reduce((total, item) => total + item.quantity, 0);

    if (totalProductQuantity >= itemToUpdate.product.stock) {
      showNotification(
        "Estoque insuficiente",
        "Não há mais unidades disponíveis desse produto."
      );
      return;
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        item === itemToUpdate
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  }

  function decreaseCartItem(itemToUpdate: CartItem) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item === itemToUpdate
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  const cartQuantity = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total + Number(item.product.price) * item.quantity,
    0
  );

  return {
    cart,
    setCart,
    cartOpen,
    setCartOpen,
    cartAlert,
    selectedProduct,
    setSelectedProduct,
    selectedSize,
    setSelectedSize,
    selectedColor,
    setSelectedColor,
    selectedQuantity,
    setSelectedQuantity,
    cartQuantity,
    cartTotal,
    openProduct,
    addToCart,
    increaseCartItem,
    decreaseCartItem,
  };
}
