import "./Header.css";
interface HeaderProps {
  search: string;
  setSearch: (value: string) => void;
  isAuthenticated: boolean;
  userName: string;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenOrders: () => void;
  onLogout: () => void;
}

export default function Header({
  search,
  setSearch,
  isAuthenticated,
  userName,
  cartCount,
  onOpenCart,
  onOpenAuth,
  onOpenOrders,
  onLogout,
}: HeaderProps) {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <span>⚽</span> FUTMARKET
        </div>

        <div className="search-box">
          <input
            type="text"
            placeholder="Buscar produtos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="account-area">
          {isAuthenticated ? (
            <>
              <button
                className="orders-header-button"
                onClick={onOpenOrders}
              >
                Meus pedidos
              </button>

              <div className="account-menu">
                <button className="account-button">
                  Olá, {userName}
                </button>

                <div className="account-dropdown">
                  <button onClick={onOpenOrders}>Meus pedidos</button>
                  <button onClick={onLogout}>Sair</button>
                </div>
              </div>
            </>
          ) : (
            <button className="account-button" onClick={onOpenAuth}>
              Entrar
            </button>
          )}

          <button className="header-cart" onClick={onOpenCart}>
            Carrinho ({cartCount})
          </button>
        </div>
      </div>
    </header>
  );
}
