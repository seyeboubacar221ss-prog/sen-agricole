import {useCallback, useEffect, useState} from 'react';
import {AnimatePresence, motion, MotionConfig} from 'motion/react';
import {AboutPage} from './components/AboutPage';
import {AdminPage} from './components/AdminPage';
import {AuthPage} from './components/AuthPage';
import {CartDrawer} from './components/CartDrawer';
import {ChatbotWidget} from './components/ChatbotWidget';
import {ClientDashboardPage} from './components/ClientDashboardPage';
import {ContactPage} from './components/ContactPage';
import {FarmersLocationPage} from './components/FarmersLocationPage';
import {Footer} from './components/Footer';
import {HomePage} from './components/HomePage';
import {Navbar} from './components/Navbar';
import {ProductsPage} from './components/ProductsPage';
import {SellerDashboardPage} from './components/SellerDashboardPage';
import {WhatsAppFloatingButton} from './components/WhatsAppFloatingButton';
import {CartItem, PageId, Product, ProductCategory, User} from './types';

const TOKEN_STORAGE_KEY = 'sen_agricole_token';
const CART_STORAGE_KEY = 'sen_agricole_cart';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('accueil');
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Tous' | ProductCategory>('Tous');
  const [selectedLocation, setSelectedLocation] = useState('Toutes');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<User | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(Array.isArray(data.products) ? data.products : []);
      }
    } catch {
      // ignore transient network errors on initial load
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }
    let cancelled = false;
    fetch('/api/auth/me', {
      headers: {Authorization: `Bearer ${token}`},
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.user) {
          setUser(data.user);
        } else {
          setToken(null);
          setUser(null);
          try {
            localStorage.removeItem(TOKEN_STORAGE_KEY);
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {
        // keep current state on network hiccup
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const handleNavigate = (
    page: PageId,
    nextAuthTab?: 'login' | 'register',
    sectionId?: string
  ) => {
    if (nextAuthTab) setAuthTab(nextAuthTab);
    setCurrentPage(page);
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
      }, 240);
    } else {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  const handleSearchProducts = (
    query: string,
    category: 'Tous' | ProductCategory = 'Tous',
    location = 'Toutes'
  ) => {
    setSearchQuery(query);
    setSelectedCategory(category);
    setSelectedLocation(location);
    handleNavigate('produits');
  };

  const handleFilterCategory = (category: 'Tous' | ProductCategory) => {
    setSelectedCategory(category);
    setSearchQuery('');
    setSelectedLocation('Toutes');
    handleNavigate('produits');
  };

  const handleFilterByLocation = (region: string) => {
    setSelectedLocation(region);
    setSelectedCategory('Tous');
    setSearchQuery('');
    handleNavigate('produits');
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                product,
                quantity: Math.min(product.stock, item.quantity + quantity),
              }
            : item
        );
      }
      return [...prev, {product, quantity: Math.min(product.stock, quantity)}];
    });
    setCartOpen(true);
  };

  const handleUpdateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? {...item, quantity: Math.min(Math.max(1, item.product.stock), qty)}
          : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleOrderSuccess = () => {
    setCart([]);
    fetchProducts();
  };

  const handleAuthSuccess = (nextToken: string, nextUser: User) => {
    setToken(nextToken);
    setUser(nextUser);
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    } catch {
      // ignore
    }
    if (nextUser.role === 'admin') {
      handleNavigate('admin');
    } else if (nextUser.role === 'seller') {
      handleNavigate('vendeur');
    } else {
      handleNavigate('client');
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
    handleNavigate('accueil');
  };

  const handleToggleFavorite = async (productId: string) => {
    if (!token || !user) {
      handleNavigate('connexion', 'login');
      return;
    }
    try {
      const res = await fetch(`/api/auth/favorites/${encodeURIComponent(productId)}`, {
        method: 'PUT',
        headers: {Authorization: `Bearer ${token}`},
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) setUser(data.user);
      }
    } catch {
      // ignore
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-[#174C35]">
        <Navbar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          user={user}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            >
              {currentPage === 'accueil' && (
                <HomePage
                  products={products}
                  user={user}
                  onNavigate={handleNavigate}
                  onSearchProducts={handleSearchProducts}
                  onFilterCategory={handleFilterCategory}
                  onFilterByLocation={handleFilterByLocation}
                  onAddToCart={(product) => handleAddToCart(product, 1)}
                  onSelectProduct={(product) => {
                    setSelectedProduct(product);
                    handleNavigate('produits');
                  }}
                  onToggleFavorite={handleToggleFavorite}
                />
              )}

              {currentPage === 'produits' && (
                <ProductsPage
                  products={products}
                  loading={productsLoading}
                  user={user}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  selectedLocation={selectedLocation}
                  onLocationChange={setSelectedLocation}
                  onAddToCart={handleAddToCart}
                  selectedProduct={selectedProduct}
                  onSelectProduct={setSelectedProduct}
                  onToggleFavorite={handleToggleFavorite}
                />
              )}

              {currentPage === 'agriculteurs' && (
                <FarmersLocationPage
                  products={products}
                  onFilterByLocation={handleFilterByLocation}
                  onNavigate={handleNavigate}
                />
              )}

              {currentPage === 'apropos' && <AboutPage onNavigate={handleNavigate} />}

              {currentPage === 'contact' && <ContactPage />}

              {currentPage === 'connexion' && (
                <AuthPage initialMode={authTab} onAuthSuccess={handleAuthSuccess} />
              )}

              {currentPage === 'client' && (
                user ? (
                  <ClientDashboardPage
                    user={user}
                    token={token || ''}
                    products={products}
                    onUserUpdate={setUser}
                    onLogout={handleLogout}
                    onNavigate={handleNavigate}
                    onAddToCart={(product) => handleAddToCart(product, 1)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ) : (
                  <AuthPage initialMode="login" onAuthSuccess={handleAuthSuccess} />
                )
              )}

              {currentPage === 'vendeur' && (
                user && user.role === 'seller' ? (
                  <SellerDashboardPage
                    user={user}
                    token={token || ''}
                    products={products}
                    onUserUpdate={setUser}
                    onRefreshProducts={fetchProducts}
                    onLogout={handleLogout}
                  />
                ) : (
                  <AuthPage initialMode="login" onAuthSuccess={handleAuthSuccess} />
                )
              )}

              {currentPage === 'admin' && (
                <AdminPage
                  user={user}
                  token={token}
                  products={products}
                  onAuthSuccess={handleAuthSuccess}
                  onRefreshProducts={fetchProducts}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer onNavigate={handleNavigate} onFilterCategory={handleFilterCategory} />

        <CartDrawer
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cart}
          user={user}
          token={token}
          onUpdateQty={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onOrderSuccess={handleOrderSuccess}
          onGoToProducts={() => {
            setCartOpen(false);
            handleNavigate('produits');
          }}
        />

        <WhatsAppFloatingButton />
        <ChatbotWidget onNavigate={handleNavigate} />
      </div>
    </MotionConfig>
  );
}
