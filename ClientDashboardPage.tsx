import {FormEvent, useEffect, useState} from 'react';
import {Heart, LogOut, Package, Plus, User as UserIcon} from 'lucide-react';
import {Order, OrderStatus, PageId, Product, User} from '../types';
import {formatCfa, formatDateFr} from '../utils/format';
import {ProductVisual} from './ProductVisual';

interface ClientDashboardPageProps {
  user: User;
  token: string;
  products: Product[];
  onUserUpdate: (u: User) => void;
  onLogout: () => void;
  onNavigate: (page: PageId) => void;
  onAddToCart: (product: Product) => void;
  onToggleFavorite: (productId: string) => void;
}

const ORDER_STEPS: OrderStatus[] = [
  'En attente',
  'En préparation',
  'Expédiée',
  'Livrée',
];

export function ClientDashboardPage({
  user,
  token,
  products,
  onUserUpdate,
  onLogout,
  onNavigate,
  onAddToCart,
  onToggleFavorite,
}: ClientDashboardPageProps) {
  const [tab, setTab] = useState<'orders' | 'favorites' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone || '');
  const [location, setLocation] = useState(user.location || 'Keur Massar');
  const [address, setAddress] = useState(user.address || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingOrders(true);
    fetch('/api/orders/my', {
      headers: {Authorization: `Bearer ${token}`},
    })
      .then((res) => (res.ok ? res.json() : {orders: []}))
      .then((data) => {
        if (active) setOrders(Array.isArray(data.orders) ? data.orders : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingOrders(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({fullName, phone, location, address}),
      });
      if (res.ok) {
        const data = await res.json();
        onUserUpdate(data.user);
        setProfileSaved(true);
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const favoriteProducts = products.filter((p) => user.favorites?.includes(p.id));

  return (
    <div className="bg-gradient-to-b from-[#F5F2E8]/60 via-[#F5F2E8]/25 to-white min-h-[75vh] text-[#174C35]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Top Client Banner */}
        <div className="p-6 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#79A85A] tracking-wide">
              Espace Client / Acheteur
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#174C35]">
              Bonjour, {user.fullName}
            </h1>
            <p className="text-xs text-[#2C4A3B]/80 mt-0.5">
              {user.email} · {user.location || 'Dakar'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('produits')}
              className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#174C35] text-white text-xs font-semibold hover:bg-[#113A28] transition-colors cursor-pointer whitespace-nowrap"
            >
              Parcourir le catalogue
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/50 text-[#174C35] text-xs font-semibold hover:bg-[#F5F2E8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 p-1.5 bg-[#F5F2E8] rounded-xl border border-[#174C35]/12 w-fit">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'orders'
                ? 'bg-[#174C35] text-white'
                : 'text-[#2C4A3B] hover:text-[#174C35]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Commandes ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('favorites')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'favorites'
                ? 'bg-[#174C35] text-white'
                : 'text-[#2C4A3B] hover:text-[#174C35]'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Favoris ({favoriteProducts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'profile'
                ? 'bg-[#174C35] text-white'
                : 'text-[#2C4A3B] hover:text-[#174C35]'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Mon profil</span>
          </button>
        </div>

        {/* TAB 1: Orders + Tracking */}
        {tab === 'orders' && (
          <div className="mt-6 space-y-5">
            {loadingOrders ? (
              <p className="text-sm text-[#2C4A3B]">Chargement de vos commandes...</p>
            ) : orders.length === 0 ? (
              <div className="p-10 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#F5F2E8] flex items-center justify-center mx-auto mb-3">
                  <Package className="w-6 h-6 text-[#79A85A]" />
                </div>
                <p className="font-display text-lg font-semibold text-[#174C35]">
                  Aucune commande passée pour l’instant
                </p>
                <p className="mt-1 text-sm text-[#2C4A3B]/80">
                  Ajoutez des fruits et légumes frais au panier pour suivre votre livraison
                  ici.
                </p>
              </div>
            ) : (
              orders.map((order) => {
                const stepIdx = ORDER_STEPS.indexOf(order.status);
                return (
                  <div
                    key={order.id}
                    className="p-6 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#174C35]/10">
                      <div>
                        <p className="font-mono font-semibold text-[#174C35]">
                          {order.reference}{' '}
                          <span className="font-sans font-normal text-xs text-[#2C4A3B]/75">
                            · {formatDateFr(order.createdAt)}
                          </span>
                        </p>
                        <p className="text-xs text-[#2C4A3B] mt-1">
                          {order.deliveryMode} · {order.customerLocation} ({order.deliveryAddress})
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="font-mono tabular-nums text-lg font-bold text-[#174C35]">
                          {formatCfa(order.totalCfa)}
                        </p>
                        <p className="text-xs text-[#2C4A3B]/80">
                          {order.paymentMethod} · {order.paymentStatus}
                        </p>
                      </div>
                    </div>

                    {/* Progress Tracker */}
                    <div className="grid grid-cols-4 gap-2 pt-1">
                      {ORDER_STEPS.map((step, idx) => {
                        const completed = idx <= stepIdx;
                        return (
                          <div key={step} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full ${
                                completed ? 'bg-[#79A85A]' : 'bg-[#F5F2E8]'
                              }`}
                            />
                            <p
                              className={`text-[11px] font-semibold ${
                                completed ? 'text-[#174C35]' : 'text-[#2C4A3B]/45'
                              }`}
                            >
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="text-xs text-[#2C4A3B] pt-2">
                      Articles :{' '}
                      {order.items
                        .map((i) => `${i.quantity}× ${i.productName}`)
                        .join(', ')}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: Favorites */}
        {tab === 'favorites' && (
          <div className="mt-6">
            {favoriteProducts.length === 0 ? (
              <div className="p-10 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#F5F2E8] flex items-center justify-center mx-auto mb-3">
                  <Heart className="w-6 h-6 text-[#79A85A]" />
                </div>
                <p className="font-display text-lg font-semibold text-[#174C35]">
                  Votre liste de favoris est vide
                </p>
                <p className="mt-1 text-sm text-[#2C4A3B]/80">
                  Cliquez sur le cœur sur n’importe quel produit pour le retrouver ici.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteProducts.map((product) => (
                  <div
                    key={product.id}
                    className="group rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] overflow-hidden flex flex-col justify-between"
                  >
                    <div className="aspect-[4/3]">
                      <ProductVisual
                        imageUrl={product.imageUrl}
                        name={product.name}
                        category={product.category}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="p-5 space-y-3">
                      <div>
                        <p className="text-xs font-medium text-[#79A85A]">
                          {product.category} · {product.region}
                        </p>
                        <p className="font-semibold text-[#174C35] mt-0.5">
                          {product.name}
                        </p>
                        <p className="font-mono tabular-nums text-sm font-bold text-[#174C35] mt-1">
                          {formatCfa(product.priceCfa)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onAddToCart(product)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#174C35] text-white text-xs font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Panier</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(product.id)}
                          className="px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 text-xs font-medium text-[#2C4A3B] hover:text-red-600 hover:bg-red-50/40 transition-colors cursor-pointer"
                        >
                          Retirer
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Profile */}
        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 max-w-xl p-6 sm:p-8 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-[#174C35]">
              Modifier mes informations
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#174C35] mb-1">
                Nom complet
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#174C35] mb-1">
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#174C35] mb-1">
                  Localisation
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
                >
                  <option value="Keur Massar">Keur Massar</option>
                  <option value="Dakar">Dakar</option>
                  <option value="Pikine / Guédiawaye">Pikine / Guédiawaye</option>
                  <option value="Rufisque">Rufisque</option>
                  <option value="Thiès">Thiès</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#174C35] mb-1">
                Adresse habituelle de livraison
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Quartier, rue..."
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
              />
            </div>

            {profileSaved && (
              <p className="text-xs text-[#79A85A] font-semibold">
                Informations enregistrées avec succès.
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 min-h-[42px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
            >
              {savingProfile ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
