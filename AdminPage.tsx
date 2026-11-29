import {FormEvent, useCallback, useEffect, useState} from 'react';
import {
  LayoutDashboard,
  Mail,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import {
  ContactMessage,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  User,
} from '../types';
import {formatCfa, formatDateFr} from '../utils/format';

interface AdminPageProps {
  user: User | null;
  token: string | null;
  products: Product[];
  onAuthSuccess: (token: string, user: User) => void;
  onRefreshProducts: () => Promise<void>;
}

type AdminTab = 'overview' | 'products' | 'orders' | 'messages';

export function AdminPage({
  user,
  token,
  products,
  onAuthSuccess,
  onRefreshProducts,
}: AdminPageProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [hasAdminConfigured, setHasAdminConfigured] = useState(true);
  const [usesEnvPasscode, setUsesEnvPasscode] = useState(false);

  const [adminEmail, setAdminEmail] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [workspaceError, setWorkspaceError] = useState('');

  // New product form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Légumes');
  const [newRegion, setNewRegion] = useState('Keur Massar');
  const [newUnit, setNewUnit] = useState('Caisse de 5 kg');
  const [newPrice, setNewPrice] = useState('3500');
  const [newStock, setNewStock] = useState('30');
  const [newImageUrl, setNewImageUrl] = useState(
    '/src/assets/images/product_tomates_fraiches_1795872507977.jpg'
  );
  const [newDescription, setNewDescription] = useState('');
  const [creatingProduct, setCreatingProduct] = useState(false);

  const isAdmin = Boolean(user && user.role === 'admin' && token);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        setHasAdminConfigured(Boolean(data.hasAdminConfigured));
        setUsesEnvPasscode(Boolean(data.usesEnvPasscode));
      })
      .catch(() => {})
      .finally(() => setStatusLoading(false));
  }, []);

  const fetchAdminData = useCallback(async () => {
    if (!token || user?.role !== 'admin') return;
    setWorkspaceError('');
    try {
      const [ordRes, msgRes] = await Promise.all([
        fetch('/api/admin/orders', {headers: {Authorization: `Bearer ${token}`}}),
        fetch('/api/admin/messages', {headers: {Authorization: `Bearer ${token}`}}),
      ]);
      if (ordRes.ok) {
        const ordData = await ordRes.json();
        setOrders(Array.isArray(ordData.orders) ? ordData.orders : []);
      }
      if (msgRes.ok) {
        const msgData = await msgRes.json();
        setMessages(Array.isArray(msgData.messages) ? msgData.messages : []);
      }
    } catch {
      setWorkspaceError('Impossible de charger les données d’administration.');
    }
  }, [token, user]);

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin, fetchAdminData]);

  const handleBootstrapAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          fullName: adminName || 'Administrateur SEN AGRICOLE',
          email: adminEmail,
          password: adminPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Impossible de configurer l’administrateur.');
      } else {
        setHasAdminConfigured(true);
        onAuthSuccess(data.token, data.user);
      }
    } catch {
      setAuthError('Erreur de connexion au serveur.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(
          usesEnvPasscode
            ? {passcode: adminPassword}
            : {email: adminEmail, password: adminPassword}
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Identifiants invalides.');
      } else {
        onAuthSuccess(data.token, data.user);
      }
    } catch {
      setAuthError('Erreur de connexion au serveur.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setCreatingProduct(true);
    setWorkspaceError('');
    try {
      const res = await fetch('/api/seller/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          region: newRegion,
          unit: newUnit,
          priceCfa: Number(newPrice),
          stock: Number(newStock),
          imageUrl: newImageUrl,
          description: newDescription,
          featured: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setWorkspaceError(data.error || 'Erreur lors de la création du produit.');
      } else {
        setNewName('');
        setNewDescription('');
        await onRefreshProducts();
      }
    } catch {
      setWorkspaceError('Erreur réseau.');
    } finally {
      setCreatingProduct(false);
    }
  };

  const handleAdjustStock = async (product: Product, delta: number) => {
    if (!token) return;
    const nextStock = Math.max(0, product.stock + delta);
    const res = await fetch(`/api/seller/products/${product.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({stock: nextStock}),
    });
    if (res.ok) {
      await onRefreshProducts();
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!token) return;
    const res = await fetch(`/api/seller/products/${productId}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${token}`},
    });
    if (res.ok) {
      await onRefreshProducts();
    }
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!token) return;
    const res = await fetch(`/api/seller/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({status}),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
    }
  };

  const handleToggleMessage = async (msgId: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/messages/${msgId}`, {
      method: 'PATCH',
      headers: {Authorization: `Bearer ${token}`},
    });
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => prev.map((m) => (m.id === msgId ? data.message : m)));
    }
  };

  if (statusLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-[#2C4A3B]">
        Vérification de l’espace administrateur...
      </div>
    );
  }

  if (!isAdmin) {
    const showBootstrap = !usesEnvPasscode && !hasAdminConfigured;
    return (
      <div className="bg-gradient-to-b from-[#F5F2E8]/60 via-white to-white min-h-[70vh] text-[#174C35]">
        <section className="max-w-md mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="text-center mb-8">
            <p className="text-xs font-semibold text-[#79A85A] tracking-wide mb-2">
              Administration SEN AGRICOLE
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#174C35]">
              {showBootstrap
                ? 'Initialiser le compte administrateur'
                : 'Accès administrateur'}
            </h1>
            <p className="mt-2 text-sm text-[#2C4A3B]">
              {showBootstrap
                ? 'Créez votre compte administrateur initial pour superviser le catalogue, les vendeurs, les commandes et les messages.'
                : 'Connectez-vous pour gérer la marketplace SEN AGRICOLE.'}
            </p>
          </div>

          <form
            onSubmit={showBootstrap ? handleBootstrapAdmin : handleAdminLogin}
            className="p-6 sm:p-8 rounded-2xl border border-[#174C35]/12 bg-white shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] space-y-4"
          >
            {showBootstrap && (
              <div>
                <label
                  htmlFor="adm-name"
                  className="block text-sm font-medium text-[#174C35] mb-1.5"
                >
                  Nom du responsable
                </label>
                <input
                  id="adm-name"
                  type="text"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="Administrateur SEN AGRICOLE"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                />
              </div>
            )}

            {!usesEnvPasscode && (
              <div>
                <label
                  htmlFor="adm-email"
                  className="block text-sm font-medium text-[#174C35] mb-1.5"
                >
                  E-mail administrateur
                </label>
                <input
                  id="adm-email"
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="seyeboubacar221ss@gmail.com"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="adm-pass"
                className="block text-sm font-medium text-[#174C35] mb-1.5"
              >
                {usesEnvPasscode ? 'Code administrateur' : 'Mot de passe'}
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                minLength={usesEnvPasscode ? 1 : 6}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
              />
            </div>

            {authError && (
              <p
                role="alert"
                className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full px-6 py-3 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {authSubmitting
                ? 'Vérification...'
                : showBootstrap
                  ? 'Activer l’espace administrateur'
                  : 'Ouvrir l’espace administrateur'}
            </button>
          </form>
        </section>
      </div>
    );
  }

  const totalRevenue = orders.reduce((acc, o) => acc + o.totalCfa, 0);
  const lowStockCount = products.filter((p) => p.stock <= 10).length;
  const unreadMessages = messages.filter((m) => m.status === 'Nouveau').length;

  const tabs: {id: AdminTab; label: string; icon: typeof LayoutDashboard}[] = [
    {id: 'overview', label: 'Vue d’ensemble', icon: LayoutDashboard},
    {id: 'products', label: 'Produits', icon: Package},
    {id: 'orders', label: 'Commandes', icon: ShoppingCart},
    {id: 'messages', label: 'Messages', icon: Mail},
  ];

  return (
    <div className="bg-gradient-to-b from-[#F5F2E8]/60 via-[#F5F2E8]/25 to-white min-h-[75vh] text-[#174C35]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="p-6 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#79A85A]">
              Espace administrateur · {user?.email}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#174C35] mt-0.5">
              Gestion SEN AGRICOLE
            </h1>
          </div>

          <div
            role="tablist"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F5F2E8] rounded-xl border border-[#174C35]/12"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#174C35] text-white'
                      : 'text-[#2C4A3B] hover:text-[#174C35]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {workspaceError && (
          <p
            role="alert"
            className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
          >
            {workspaceError}
          </p>
        )}

        {activeTab === 'overview' && (
          <div className="mt-8 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="p-5 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)]">
                <p className="text-xs font-medium text-[#2C4A3B]/80">Produits au catalogue</p>
                <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-[#174C35]">
                  {products.length}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#E7A94B] tabular-nums">
                  {lowStockCount} en stock faible (≤ 10)
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)]">
                <p className="text-xs font-medium text-[#2C4A3B]/80">Commandes enregistrées</p>
                <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-[#174C35]">
                  {orders.length}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)]">
                <p className="text-xs font-medium text-[#2C4A3B]/80">Volume des commandes</p>
                <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-[#174C35]">
                  {formatCfa(totalRevenue)}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)]">
                <p className="text-xs font-medium text-[#2C4A3B]/80">Messages clients</p>
                <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-[#174C35]">
                  {messages.length}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#79A85A] tabular-nums">
                  {unreadMessages} non lu(s)
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <form
                onSubmit={handleCreateProduct}
                className="p-6 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] space-y-4"
              >
                <h2 className="font-display text-lg font-semibold text-[#174C35]">
                  Ajouter un produit agricole
                </h2>

                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Nom du produit"
                  className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                />

                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
                  >
                    <option value="Fruits">Fruits</option>
                    <option value="Légumes">Légumes</option>
                    <option value="Produits frais">Produits frais</option>
                    <option value="Produits de saison">Produits de saison</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={newRegion}
                    onChange={(e) => setNewRegion(e.target.value)}
                    placeholder="Région"
                    className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    placeholder="Unité"
                    className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                  />
                  <input
                    type="number"
                    min={100}
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] font-mono tabular-nums focus:bg-white focus:outline-none focus:border-[#174C35]"
                  />
                  <input
                    type="number"
                    min={0}
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] font-mono tabular-nums focus:bg-white focus:outline-none focus:border-[#174C35]"
                  />
                </div>

                <select
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
                >
                  <option value="/src/assets/images/product_tomates_fraiches_1795872507977.jpg">
                    Photo Tomates fraîches
                  </option>
                  <option value="/src/assets/images/product_oignons_violets_1795872508601.jpg">
                    Photo Oignons violets
                  </option>
                  <option value="/src/assets/images/product_mangues_kent_1795871475451.jpg">
                    Photo Mangues Kent
                  </option>
                  <option value="/src/assets/images/product_legumes_niayes_1795871478140.jpg">
                    Photo Légumes maraîchers
                  </option>
                  <option value="/assets/aistudio/image_9e7ca5a6.png">
                    Photo Carottes fraîches
                  </option>
                  <option value="/assets/aistudio/image_2a543682.png">
                    Photo Aubergines douces
                  </option>
                  <option value="/assets/aistudio/image_5b030f64.png">
                    Photo Citrons verts
                  </option>
                </select>

                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Description..."
                  className="w-full px-3 py-2 rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                />

                <button
                  type="submit"
                  disabled={creatingProduct}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{creatingProduct ? 'Ajout...' : 'Ajouter au catalogue'}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-8">
              <div className="rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#174C35]/10">
                  <h2 className="font-display text-lg font-semibold text-[#174C35]">
                    Catalogue actif ({products.length} produits)
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-[#174C35]/10 bg-[#F5F2E8]/70 text-xs text-[#2C4A3B]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Produit</th>
                        <th className="py-3 px-4 font-semibold">Producteur</th>
                        <th className="py-3 px-4 font-semibold text-right">Prix</th>
                        <th className="py-3 px-4 font-semibold text-center">Stock</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#174C35]/10">
                      {products.map((product) => (
                        <tr key={product.id} className="hover:bg-[#F5F2E8]/35 transition-colors">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#174C35]">{product.name}</p>
                            <p className="text-xs text-[#2C4A3B]/75">
                              {product.region} · {product.unit}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#2C4A3B]">
                            {product.producerName}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#174C35]">
                            {formatCfa(product.priceCfa)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(product, -5)}
                                className="px-2 py-1 text-xs rounded-lg border border-[#174C35]/15 text-[#174C35] hover:bg-[#F5F2E8] cursor-pointer"
                              >
                                -5
                              </button>
                              <span className="font-mono tabular-nums w-8 text-center font-semibold text-[#174C35]">
                                {product.stock}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(product, 5)}
                                className="px-2 py-1 text-xs rounded-lg border border-[#174C35]/15 text-[#174C35] hover:bg-[#F5F2E8] cursor-pointer"
                              >
                                +5
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product.id)}
                              aria-label={`Supprimer ${product.name}`}
                              className="p-2 text-[#2C4A3B]/55 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="mt-8 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#174C35]/10">
              <h2 className="font-display text-lg font-semibold text-[#174C35]">
                Suivi des commandes ({orders.length})
              </h2>
            </div>
            {orders.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#2C4A3B]/80">
                Aucune commande reçue pour le moment.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-[#174C35]/10 bg-[#F5F2E8]/70 text-xs text-[#2C4A3B]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Réf.</th>
                      <th className="py-3 px-4 font-semibold">Client & Adresse</th>
                      <th className="py-3 px-4 font-semibold">Paiement</th>
                      <th className="py-3 px-4 font-semibold text-right">Total</th>
                      <th className="py-3 px-4 font-semibold">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#174C35]/10">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#F5F2E8]/35 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-semibold text-[#174C35]">
                          {order.reference}
                          <p className="text-xs font-sans font-normal text-[#2C4A3B]/75">
                            {formatDateFr(order.createdAt)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-[#174C35]">{order.customerName}</p>
                          <p className="text-xs text-[#2C4A3B]/75">
                            {order.customerPhone} · {order.customerLocation}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#2C4A3B]">
                          {order.paymentMethod}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-[#174C35]">
                          {formatCfa(order.totalCfa)}
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className="px-2.5 py-1.5 rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/50 text-xs font-semibold text-[#174C35] cursor-pointer"
                          >
                            <option value="En attente">En attente</option>
                            <option value="En préparation">En préparation</option>
                            <option value="Expédiée">Expédiée</option>
                            <option value="Livrée">Livrée</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="mt-8 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#174C35]/10">
              <h2 className="font-display text-lg font-semibold text-[#174C35]">
                Boîte de réception ({messages.length})
              </h2>
            </div>
            {messages.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#2C4A3B]/80">
                Aucun message reçu.
              </div>
            ) : (
              <div className="divide-y divide-[#174C35]/10">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#2C4A3B]/80">
                        <span className="font-semibold text-[#174C35]">{msg.fullName}</span>
                        <span>·</span>
                        <span>{msg.email}</span>
                        {msg.phone && (
                          <>
                            <span>·</span>
                            <span>{msg.phone}</span>
                          </>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-[#174C35]">
                        {msg.subject}
                      </p>
                      <p className="mt-1 text-sm text-[#2C4A3B]">{msg.message}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleMessage(msg.id)}
                      className="px-3.5 py-2 rounded-xl border border-[#174C35]/15 text-xs font-semibold text-[#174C35] hover:bg-[#F5F2E8] transition-colors cursor-pointer shrink-0"
                    >
                      {msg.status === 'Nouveau' ? 'Marquer comme lu' : 'Lu'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
