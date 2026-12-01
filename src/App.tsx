import { useEffect, useState, type FormEvent } from "react";
import "./App.css";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number | string;
  stock: number;
  category: string;
  imageUrl?: string | null;
}

interface CartItem {
  product: Product;
  quantity: number;
  size: string;
  color: string;
}

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

interface PaymentInfo {
  orderId: string;
  amount: number;
  pixCode: string;
  status: string;
}

interface OrderItem {
  id?: string;
  productId?: string;
  quantity: number;
  product?: {
    name?: string;
    price?: number | string;
  };
}

interface Order {
  id: string;
  total?: number | string;
  totalAmount?: number | string;
  status?: string;
  createdAt?: string;
  items?: OrderItem[];
  transaction?: {
    status?: string;
    amount?: number | string;
  } | null;
}

const API_URL = "http://localhost:3000/api";

const CATEGORIES = ["Todos", "Chuteiras", "Camisas", "Shorts", "Bolas"];

const PRODUCT_OPTIONS: Record<string, { sizes: string[]; colors: string[] }> = {
  Chuteiras: {
    sizes: ["38", "39", "40", "41", "42", "43"],
    colors: ["Preto", "Branco", "Azul", "Vermelho"],
  },
  Camisas: {
    sizes: ["P", "M", "G", "GG"],
    colors: ["Preto", "Branco", "Azul", "Vermelho", "Verde"],
  },
  Shorts: {
    sizes: ["P", "M", "G", "GG"],
    colors: ["Preto", "Branco", "Azul", "Vermelho"],
  },
  Bolas: {
    sizes: ["Tamanho 4", "Tamanho 5"],
    colors: ["Branco", "Azul", "Amarelo", "Laranja"],
  },
};

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  const [showAuth, setShowAuth] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const [showOrders, setShowOrders] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [authLoading, setAuthLoading] = useState(false);

  const [userName, setUserName] = useState(
    () => localStorage.getItem("userName") || "",
  );

  const [cartAlert, setCartAlert] = useState("");

  const [notification, setNotification] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const [token, setToken] = useState(() => localStorage.getItem("token") || "");

  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [paymentActionLoading, setPaymentActionLoading] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Não foi possível carregar os produtos.");
        }

        const data = await response.json();
        setProducts(data);
      } catch {
        setError("Não foi possível conectar ao servidor.");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  useEffect(() => {
    async function loadUser() {
      if (!token) return;

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          localStorage.removeItem("token");
          localStorage.removeItem("userName");
          setToken("");
          setUserName("");
          return;
        }

        const data = await response.json();
        const firstName = data.name?.trim().split(/\s+/)[0] || "";

        localStorage.setItem("userName", firstName);
        setUserName(firstName);
      } catch {
        // Mantém os dados locais se o servidor estiver indisponível.
      }
    }

    loadUser();
  }, [token]);

  useEffect(() => {
    if (!cartAlert) return;

    const timer = setTimeout(() => setCartAlert(""), 2500);
    return () => clearTimeout(timer);
  }, [cartAlert]);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "Todos" ||
      product.category.trim().toLowerCase() === category.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const passwordRequirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
  };

  const passwordIsValid = Object.values(passwordRequirements).every(Boolean);

  function showNotification(title: string, message: string) {
    setNotification({ title, message });
  }

  function clearAuthErrors() {
    setAuthError("");
    setFieldErrors({});
  }

  function openProduct(product: Product) {
    const options = PRODUCT_OPTIONS[product.category] || {
      sizes: ["Único"],
      colors: ["Preto", "Branco"],
    };

    setSelectedProduct(product);
    setSelectedSize(options.sizes[0]);
    setSelectedColor(options.colors[0]);
    setSelectedQuantity(1);
  }

  function closeProduct() {
    setSelectedProduct(null);
  }

  function addToCart(
    product: Product,
    size: string,
    color: string,
    quantity: number,
  ) {
    const alreadyInCart = cart
      .filter((item) => item.product.id === product.id)
      .reduce((total, item) => total + item.quantity, 0);

    if (alreadyInCart + quantity > product.stock) {
      showNotification(
        "Estoque insuficiente",
        `Você já possui ${alreadyInCart} unidade(s) desse produto no carrinho.`,
      );
      return;
    }

    setCart((currentCart) => {
      const existing = currentCart.find(
        (item) =>
          item.product.id === product.id &&
          item.size === size &&
          item.color === color,
      );

      if (existing) {
        return currentCart.map((item) =>
          item.product.id === product.id &&
          item.size === size &&
          item.color === color
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }

      return [...currentCart, { product, quantity, size, color }];
    });

    setCartAlert(`${product.name} adicionado ao carrinho!`);
    closeProduct();
  }

  function increaseCartItem(itemToIncrease: CartItem) {
    const totalOfProduct = cart
      .filter((item) => item.product.id === itemToIncrease.product.id)
      .reduce((total, item) => total + item.quantity, 0);

    if (totalOfProduct >= itemToIncrease.product.stock) {
      showNotification(
        "Estoque máximo atingido",
        `Temos apenas ${itemToIncrease.product.stock} unidade(s) disponíveis desse produto.`,
      );
      return;
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        item.product.id === itemToIncrease.product.id &&
        item.size === itemToIncrease.size &&
        item.color === itemToIncrease.color
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    );
  }

  function decreaseCartItem(itemToDecrease: CartItem) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.product.id === itemToDecrease.product.id &&
          item.size === itemToDecrease.size &&
          item.color === itemToDecrease.color
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  async function loadOrders() {
    if (!token) return;

    setOrdersLoading(true);
    setOrdersError("");

    try {
      const response = await fetch(`${API_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Não foi possível carregar seus pedidos.",
        );
      }

      const ordersList = Array.isArray(data)
        ? data
        : Array.isArray(data.orders)
          ? data.orders
          : Array.isArray(data.data)
            ? data.data
            : [];

      setOrders(ordersList);
    } catch (error) {
      setOrdersError(
        error instanceof Error ? error.message : "Erro ao carregar pedidos.",
      );
    } finally {
      setOrdersLoading(false);
    }
  }

  async function openOrders() {
    setShowAccountMenu(false);
    setShowOrders(true);
    await loadOrders();
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearAuthErrors();

    if (authMode === "register") {
      const errors: FieldErrors = {};

      if (name.trim().length < 2) {
        errors.name = "Informe um nome com pelo menos 2 caracteres.";
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errors.email = "Informe um e-mail válido.";
      }

      if (password.length < 8) {
        errors.password = "A senha precisa ter pelo menos 8 caracteres.";
      } else if (!/[A-Z]/.test(password)) {
        errors.password = "Adicione pelo menos uma letra maiúscula.";
      } else if (!/[a-z]/.test(password)) {
        errors.password = "Adicione pelo menos uma letra minúscula.";
      } else if (!/[0-9]/.test(password)) {
        errors.password = "Adicione pelo menos um número.";
      }

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        return;
      }
    }

    setAuthLoading(true);

    try {
      const endpoint =
        authMode === "login"
          ? `${API_URL}/auth/login`
          : `${API_URL}/auth/register`;

      const body =
        authMode === "login"
          ? { email, password }
          : { name: name.trim(), email: email.trim(), password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.errors && Array.isArray(data.errors)) {
          const errors: FieldErrors = {};

          data.errors.forEach((item: { field: string; message: string }) => {
            if (
              item.field === "name" ||
              item.field === "email" ||
              item.field === "password"
            ) {
              errors[item.field] = item.message;
            }
          });

          setFieldErrors(errors);
        } else if (data.field === "email") {
          setFieldErrors({ email: data.message });
        } else {
          setAuthError(data.message || "Não foi possível autenticar.");
        }

        return;
      }

      localStorage.setItem("token", data.token);
      setToken(data.token);

      const firstName = data.user?.name?.trim().split(/\s+/)[0] || "";

      localStorage.setItem("userName", firstName);
      setUserName(firstName);

      setShowAuth(false);
      setShowAccountMenu(false);
      setName("");
      setEmail("");
      setPassword("");
      clearAuthErrors();

      showNotification(
        authMode === "login" ? "Login realizado!" : "Cadastro realizado!",
        authMode === "login"
          ? "Você entrou na sua conta com sucesso."
          : "Sua conta foi criada e você já está conectado!",
      );
    } catch {
      setAuthError("Não foi possível conectar ao servidor.");
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");

    setToken("");
    setUserName("");
    setOrders([]);
    setShowOrders(false);
    setShowAccountMenu(false);

    showNotification("Até logo!", "Você saiu da sua conta.");
  }

  async function handleCheckout() {
    if (!token) {
      setAuthMode("login");
      clearAuthErrors();
      setShowAuth(true);
      setShowAccountMenu(false);
      return;
    }

    if (cart.length === 0 || checkoutLoading) return;

    setCheckoutLoading(true);

    try {
      let orderId = pendingOrderId;

      if (!orderId) {
        const groupedItems = Object.values(
          cart.reduce<Record<string, { productId: string; quantity: number }>>(
            (acc, item) => {
              if (!acc[item.product.id]) {
                acc[item.product.id] = {
                  productId: item.product.id,
                  quantity: 0,
                };
              }

              acc[item.product.id].quantity += item.quantity;

              return acc;
            },
            {},
          ),
        );

        const orderResponse = await fetch(`${API_URL}/orders`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ items: groupedItems }),
        });

        const orderData = await orderResponse.json();

        if (!orderResponse.ok) {
          throw new Error(orderData.message || "Erro ao criar pedido.");
        }

        orderId = orderData.id;
        setPendingOrderId(orderId);
      }

      const paymentResponse = await fetch(
        `${API_URL}/orders/${orderId}/payment`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const paymentData = await paymentResponse.json();

      if (!paymentResponse.ok) {
        throw new Error(paymentData.message || "Erro ao iniciar pagamento.");
      }

      setPaymentInfo({
        orderId,
        amount: Number(paymentData.transaction.amount),
        pixCode: paymentData.gateway?.pix_code || "",
        status: paymentData.transaction.status,
      });

      setPendingOrderId("");
      setCart([]);
      setShowCart(false);
    } catch (error) {
      showNotification(
        "Não foi possível finalizar",
        error instanceof Error
          ? error.message
          : "Ocorreu um erro ao processar seu pedido.",
      );
    } finally {
      setCheckoutLoading(false);
    }
  }

  async function handlePaymentSimulation(action: "approve" | "decline") {
    if (!paymentInfo || !token || paymentActionLoading) return;

    setPaymentActionLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/orders/${paymentInfo.orderId}/payment/simulate/${action}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Não foi possível simular o pagamento.",
        );
      }

      const newStatus = data.transaction?.status;

      setPaymentInfo((current) =>
        current
          ? {
              ...current,
              status: newStatus || current.status,
            }
          : null,
      );

      await loadOrders();

      showNotification(
        action === "approve" ? "Pagamento aprovado!" : "Pagamento recusado!",
        action === "approve"
          ? "A simulação confirmou o pagamento com sucesso."
          : "A simulação registrou a recusa do pagamento.",
      );
    } catch (error) {
      showNotification(
        "Erro na simulação",
        error instanceof Error
          ? error.message
          : "Não foi possível executar a simulação.",
      );
    } finally {
      setPaymentActionLoading(false);
    }
  }

  const cartQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartTotal = cart.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0,
  );

  const formatPrice = (price: number | string) =>
    Number(price).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  const formatDate = (date?: string) => {
    if (!date) return "Data não disponível";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Data não disponível";
    }

    return parsedDate.toLocaleString("pt-BR");
  };

  const selectedOptions = selectedProduct
    ? PRODUCT_OPTIONS[selectedProduct.category] || {
        sizes: ["Único"],
        colors: ["Preto", "Branco"],
      }
    : null;

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <a href="#" className="logo">
            <span className="logo-icon">⚽</span>
            FUT<span>MARKET</span>
          </a>

          <div className="search-box">
            <input
              type="text"
              placeholder="Buscar produtos..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <span>⌕</span>
          </div>

          <div className="account-area">
            {token && (
              <button className="orders-header-button" onClick={openOrders}>
                📦 Meus pedidos
              </button>
            )}

            <button
              className="account-button"
              onClick={() => {
                if (token) {
                  setShowAccountMenu((current) => !current);
                } else {
                  setAuthMode("login");
                  clearAuthErrors();
                  setShowAuth(true);
                }
              }}
              aria-label="Minha conta"
              title="Minha conta"
            >
              <span>👤</span>
              <small>{token ? userName || "Minha conta" : "Entrar"}</small>
            </button>

            {showAccountMenu && token && (
              <div className="account-menu">
                <strong>Olá, {userName || "usuário"}!</strong>
                <button onClick={handleLogout}>Sair da conta</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main>
        {cartAlert && (
          <div className="cart-toast">
            <span>✓</span>
            {cartAlert}
          </div>
        )}

        <section className="hero">
          <div className="hero-content">
            <span className="hero-tag">SEU JOGO. SEU ESTILO.</span>
            <h1>
              EQUIPAMENTO
              <br />
              DE <span>CAMPEÃO.</span>
            </h1>
            <p>
              Encontre os melhores equipamentos para elevar seu futebol a outro
              nível.
            </p>
            <a href="#catalog" className="hero-button">
              EXPLORAR PRODUTOS →
            </a>
          </div>
          <div className="hero-decoration">⚽</div>
        </section>

        <section className="catalog" id="catalog">
          <div className="section-heading">
            <div>
              <span className="section-tag">NOSSA SELEÇÃO</span>
              <h2>Explore os produtos</h2>
            </div>
            <span className="product-count">
              {filteredProducts.length} produtos
            </span>
          </div>

          <div className="categories">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                className={category === item ? "category active" : "category"}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {loading && <p className="feedback">Carregando produtos...</p>}
          {error && <p className="feedback error">{error}</p>}

          {!loading && !error && filteredProducts.length === 0 && (
            <p className="feedback">Nenhum produto encontrado.</p>
          )}

          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article
                className="product-card clickable-product"
                key={product.id}
                onClick={() => openProduct(product)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") openProduct(product);
                }}
                role="button"
                tabIndex={0}
              >
                <div className="product-image">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} />
                  ) : (
                    <span>⚽</span>
                  )}

                  {product.stock <= 0 && (
                    <span className="stock-label">ESGOTADO</span>
                  )}
                </div>

                <div className="product-info">
                  <span className="product-category">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>

                  <div className="product-bottom">
                    <strong>{formatPrice(product.price)}</strong>
                    <button
                      disabled={product.stock <= 0}
                      onClick={(event) => {
                        event.stopPropagation();
                        openProduct(product);
                      }}
                    >
                      {product.stock > 0 ? "VER DETALHES +" : "INDISPONÍVEL"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {selectedProduct && selectedOptions && (
        <div className="product-detail-overlay" onClick={closeProduct}>
          <div
            className="product-detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="product-detail-close"
              onClick={closeProduct}
              aria-label="Fechar detalhes"
            >
              ×
            </button>

            <div className="product-detail-image">
              {selectedProduct.imageUrl ? (
                <img
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                />
              ) : (
                <span>⚽</span>
              )}
            </div>

            <div className="product-detail-info">
              <span className="product-category">
                {selectedProduct.category}
              </span>

              <h2>{selectedProduct.name}</h2>

              <strong className="product-detail-price">
                {formatPrice(selectedProduct.price)}
              </strong>

              <p className="product-detail-description">
                {selectedProduct.description}
              </p>

              <div className="product-detail-stock">
                <span>Disponibilidade:</span>
                <strong
                  className={
                    selectedProduct.stock > 0 ? "in-stock" : "out-stock"
                  }
                >
                  {selectedProduct.stock > 0
                    ? `${selectedProduct.stock} unidades em estoque`
                    : "Produto esgotado"}
                </strong>
              </div>

              <div className="product-option">
                <strong>
                  {selectedProduct.category === "Bolas"
                    ? "Tamanho"
                    : selectedProduct.category === "Chuteiras"
                      ? "Numeração"
                      : "Tamanho"}
                </strong>

                <div className="product-option-list">
                  {selectedOptions.sizes.map((size) => (
                    <button
                      key={size}
                      className={selectedSize === size ? "selected" : ""}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="product-option">
                <strong>Cor disponível</strong>

                <div className="product-option-list">
                  {selectedOptions.colors.map((color) => (
                    <button
                      key={color}
                      className={selectedColor === color ? "selected" : ""}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              <div className="product-detail-quantity">
                <strong>Quantidade</strong>

                <div className="quantity-selector">
                  <button
                    onClick={() =>
                      setSelectedQuantity((quantity) =>
                        Math.max(1, quantity - 1),
                      )
                    }
                    disabled={selectedQuantity <= 1}
                  >
                    −
                  </button>

                  <span>{selectedQuantity}</span>

                  <button
                    onClick={() =>
                      setSelectedQuantity((quantity) =>
                        Math.min(selectedProduct.stock, quantity + 1),
                      )
                    }
                    disabled={selectedQuantity >= selectedProduct.stock}
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                className="product-detail-add"
                disabled={selectedProduct.stock <= 0}
                onClick={() =>
                  addToCart(
                    selectedProduct,
                    selectedSize,
                    selectedColor,
                    selectedQuantity,
                  )
                }
              >
                {selectedProduct.stock > 0
                  ? "ADICIONAR AO CARRINHO"
                  : "PRODUTO ESGOTADO"}
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        className="floating-cart"
        onClick={() => setShowCart(true)}
        aria-label="Abrir carrinho"
      >
        <span className="floating-cart-icon">🛒</span>
        <span className="floating-cart-label">Meu carrinho</span>
        <span className="floating-cart-count">{cartQuantity}</span>
      </button>

      {showCart && (
        <div className="cart-overlay" onClick={() => setShowCart(false)}>
          <div
            className="cart-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cart-modal-header">
              <div>
                <span className="section-tag">SEU PEDIDO</span>
                <h2>Carrinho de compras</h2>
                <p>{cartQuantity} itens no carrinho</p>
              </div>

              <button
                className="cart-close"
                onClick={() => setShowCart(false)}
                aria-label="Fechar carrinho"
              >
                ×
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="cart-empty">
                <span>🛒</span>
                <h3>Seu carrinho está vazio</h3>
                <p>Adicione alguns produtos para continuar.</p>
                <button onClick={() => setShowCart(false)}>
                  CONTINUAR COMPRANDO
                </button>
              </div>
            ) : (
              <>
                <div className="cart-modal-items">
                  {cart.map((item) => (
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
                        <strong>{item.product.name}</strong>
                        <small>
                          {formatPrice(item.product.price)} / unidade
                        </small>
                        <span>Tamanho: {item.size}</span>
                        <span>Cor: {item.color}</span>
                      </div>

                      <div className="cart-modal-actions">
                        <strong>
                          {formatPrice(
                            Number(item.product.price) * item.quantity,
                          )}
                        </strong>

                        <div className="cart-quantity-control">
                          <button
                            className="cart-quantity-button"
                            onClick={() => decreaseCartItem(item)}
                            aria-label="Diminuir quantidade"
                          >
                            −
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            className="cart-quantity-button"
                            onClick={() => increaseCartItem(item)}
                            aria-label="Aumentar quantidade"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  className="cart-continue-button"
                  onClick={() => setShowCart(false)}
                >
                  ← CONTINUAR COMPRANDO
                </button>

                <div className="cart-modal-footer">
                  <div className="cart-modal-total">
                    <span>Total do pedido</span>
                    <strong>{formatPrice(cartTotal)}</strong>
                  </div>

                  <button
                    className="checkout-button"
                    onClick={handleCheckout}
                    disabled={checkoutLoading}
                  >
                    {checkoutLoading ? "PROCESSANDO..." : "FINALIZAR COMPRA →"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {showAuth && (
        <div className="auth-overlay" onClick={() => setShowAuth(false)}>
          <div
            className="auth-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="auth-close" onClick={() => setShowAuth(false)}>
              ×
            </button>

            <h2>{authMode === "login" ? "Entrar na conta" : "Criar conta"}</h2>

            <p>
              {authMode === "login"
                ? "Entre para continuar sua compra."
                : "Cadastre-se para finalizar seu pedido."}
            </p>

            <form onSubmit={handleAuth}>
              {authMode === "register" && (
                <>
                  <input
                    type="text"
                    placeholder="Nome completo"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setFieldErrors((current) => ({
                        ...current,
                        name: undefined,
                      }));
                    }}
                    required
                  />
                  {fieldErrors.name && (
                    <p className="feedback error">{fieldErrors.name}</p>
                  )}
                </>
              )}

              <input
                type="email"
                placeholder="E-mail"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setFieldErrors((current) => ({
                    ...current,
                    email: undefined,
                  }));
                }}
                required
              />
              {fieldErrors.email && (
                <p className="feedback error">{fieldErrors.email}</p>
              )}

              <input
                type="password"
                placeholder="Senha"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setFieldErrors((current) => ({
                    ...current,
                    password: undefined,
                  }));
                }}
                required
              />

              {authMode === "register" && (
                <div className="password-requirements">
                  <small>Sua senha deve conter:</small>
                  <p className={passwordRequirements.length ? "valid" : ""}>
                    {passwordRequirements.length ? "✓" : "○"} 8 caracteres ou
                    mais
                  </p>
                  <p className={passwordRequirements.uppercase ? "valid" : ""}>
                    {passwordRequirements.uppercase ? "✓" : "○"} Uma letra
                    maiúscula
                  </p>
                  <p className={passwordRequirements.lowercase ? "valid" : ""}>
                    {passwordRequirements.lowercase ? "✓" : "○"} Uma letra
                    minúscula
                  </p>
                  <p className={passwordRequirements.number ? "valid" : ""}>
                    {passwordRequirements.number ? "✓" : "○"} Um número
                  </p>
                </div>
              )}

              {fieldErrors.password && (
                <p className="feedback error">{fieldErrors.password}</p>
              )}

              {authError && <p className="feedback error">{authError}</p>}

              <button
                type="submit"
                disabled={
                  authLoading || (authMode === "register" && !passwordIsValid)
                }
              >
                {authLoading
                  ? "Aguarde..."
                  : authMode === "login"
                    ? "ENTRAR"
                    : "CRIAR CONTA"}
              </button>
            </form>

            <p className="auth-switch">
              {authMode === "login"
                ? "Ainda não tem conta?"
                : "Já possui uma conta?"}{" "}
              <button
                onClick={() => {
                  setAuthMode(authMode === "login" ? "register" : "login");
                  setName("");
                  setPassword("");
                  setEmail("");
                  clearAuthErrors();
                }}
              >
                {authMode === "login" ? "Cadastre-se" : "Fazer login"}
              </button>
            </p>
          </div>
        </div>
      )}

      {showOrders && (
        <div className="cart-overlay" onClick={() => setShowOrders(false)}>
          <div
            className="cart-modal orders-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cart-modal-header">
              <div>
                <span className="section-tag">SUA CONTA</span>
                <h2>Meus pedidos</h2>
                <p>Acompanhe suas compras</p>
              </div>

              <button
                className="cart-close"
                onClick={() => setShowOrders(false)}
                aria-label="Fechar pedidos"
              >
                ×
              </button>
            </div>

            {ordersLoading ? (
              <p className="feedback">Carregando seus pedidos...</p>
            ) : ordersError ? (
              <div className="cart-empty">
                <p className="feedback error">{ordersError}</p>
                <button onClick={loadOrders}>TENTAR NOVAMENTE</button>
              </div>
            ) : orders.length === 0 ? (
              <div className="cart-empty">
                <span>📦</span>
                <h3>Você ainda não fez pedidos</h3>
                <p>Quando fizer uma compra, ela aparecerá aqui.</p>
                <button onClick={() => setShowOrders(false)}>
                  CONTINUAR COMPRANDO
                </button>
              </div>
            ) : (
              <div className="orders-list">
                {orders.map((order) => {
                  const paymentStatus =
                    order.transaction?.status || order.status || "PENDENTE";

                  const total =
                    order.total ??
                    order.totalAmount ??
                    order.transaction?.amount ??
                    0;

                  return (
                    <article className="order-card" key={order.id}>
                      <div className="order-card-header">
                        <div>
                          <strong>Pedido #{order.id.slice(0, 8)}</strong>
                          <small>{formatDate(order.createdAt)}</small>
                        </div>

                        <span
                          className={`order-status ${paymentStatus.toLowerCase()}`}
                        >
                          {paymentStatus}
                        </span>
                      </div>

                      <div className="order-card-items">
                        {order.items?.map((item, index) => (
                          <div
                            className="order-item"
                            key={`item.id || ${item.productId}-${index}`}
                          >
                            <span>{item.product?.name || "Produto"}</span>
                            <small>Quantidade: {item.quantity}</small>
                          </div>
                        ))}
                      </div>

                      <div className="order-card-footer">
                        <span>Total</span>
                        <strong>{formatPrice(total)}</strong>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <button
              className="cart-continue-button"
              onClick={loadOrders}
              disabled={ordersLoading}
            >
              {ordersLoading ? "ATUALIZANDO..." : "↻ ATUALIZAR PEDIDOS"}
            </button>
          </div>
        </div>
      )}

      {paymentInfo && (
        <div className="notification-overlay">
          <div className="notification-modal payment-modal">
            <div className="notification-icon">
              {paymentInfo.status === "PAID" ? "✓" : "⚽"}
            </div>

            <h3>Pedido criado!</h3>

            <p>Seu pedido foi registrado com sucesso.</p>

            <strong>Total: {formatPrice(paymentInfo.amount)}</strong>

            <p>Pagamento via PIX</p>

            {paymentInfo.pixCode ? (
              <div className="pix-code">
                <textarea readOnly value={paymentInfo.pixCode} rows={4} />

                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(paymentInfo.pixCode);

                      showNotification(
                        "Código copiado!",
                        "O código PIX foi copiado.",
                      );
                    } catch {
                      showNotification(
                        "Não foi possível copiar",
                        "Selecione e copie o código manualmente.",
                      );
                    }
                  }}
                >
                  COPIAR CÓDIGO PIX
                </button>
              </div>
            ) : (
              <p>O gateway não retornou um código PIX.</p>
            )}

            <p>
              Status: <strong>{paymentInfo.status}</strong>
            </p>

            <div className="payment-dev-warning">
              <strong>⚠️ Ambiente de desenvolvimento</strong>
              <p>
                Os botões abaixo existem exclusivamente para fins de
                desenvolvimento e testes. Eles não estarão disponíveis em
                produção.
              </p>
            </div>

            {paymentInfo.status === "PENDING" && (
              <div className="payment-simulation-actions">
                <button
                  className="payment-approve-button"
                  disabled={paymentActionLoading}
                  onClick={() => handlePaymentSimulation("approve")}
                >
                  {paymentActionLoading
                    ? "PROCESSANDO..."
                    : "✓ APROVAR PAGAMENTO"}
                </button>

                <button
                  className="payment-decline-button"
                  disabled={paymentActionLoading}
                  onClick={() => handlePaymentSimulation("decline")}
                >
                  {paymentActionLoading
                    ? "PROCESSANDO..."
                    : "✕ RECUSAR PAGAMENTO"}
                </button>
              </div>
            )}

            {paymentInfo.status === "PAID" && (
              <p className="payment-result-success">
                ✓ Pagamento aprovado com sucesso!
              </p>
            )}

            {paymentInfo.status === "FAILED" && (
              <p className="payment-result-error">✕ Pagamento recusado.</p>
            )}

            <button
              onClick={() => {
                setPaymentInfo(null);
                loadOrders();
              }}
            >
              FECHAR
            </button>
          </div>
        </div>
      )}

      {notification && (
        <div
          className="notification-overlay"
          onClick={() => setNotification(null)}
        >
          <div
            className="notification-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="notification-icon">✓</div>
            <h3>{notification.title}</h3>
            <p>{notification.message}</p>
            <button onClick={() => setNotification(null)}>ENTENDI</button>
          </div>
        </div>
      )}

      <footer>
        <p>© 2026 Fut Market — Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}

export default App;
