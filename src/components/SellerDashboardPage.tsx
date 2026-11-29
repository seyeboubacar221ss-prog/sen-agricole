import {ChangeEvent, FormEvent, useCallback, useEffect, useState} from 'react';
import {
  Edit3,
  ImagePlus,
  LogOut,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  TrendingUp,
  User as UserIcon,
} from 'lucide-react';
import {Order, OrderStatus, Product, ProductCategory, User} from '../types';
import {formatCfa, formatDateFr} from '../utils/format';
import {ProductVisual} from './ProductVisual';

interface SellerDashboardPageProps {
  user: User;
  token: string;
  products: Product[];
  onUserUpdate: (u: User) => void;
  onRefreshProducts: () => Promise<void>;
  onLogout: () => void;
}

const IMAGE_PRESETS = [
  {label: 'Tomates fraîches', value: '/src/assets/images/product_tomates_fraiches_1795872507977.jpg'},
  {label: 'Oignons violets', value: '/src/assets/images/product_oignons_violets_1795872508601.jpg'},
  {label: 'Pommes de terre', value: '/src/assets/images/product_pommes_terre_1795872509095.jpg'},
  {label: 'Carottes fraîches', value: '/assets/aistudio/image_9e7ca5a6.png'},
  {label: 'Aubergines douces', value: '/assets/aistudio/image_2a543682.png'},
  {label: 'Mangues Kent', value: '/src/assets/images/product_mangues_kent_1795871475451.jpg'},
  {label: 'Bananes douces', value: '/src/assets/images/product_bananes_casamance_1795872509595.jpg'},
  {label: 'Pastèque & Papaye', value: '/src/assets/images/product_pasteque_papaye_1795872510093.jpg'},
  {label: 'Oranges & Citrons', value: '/src/assets/images/product_oranges_citrons_1795872509617.jpg'},
  {label: 'Citrons verts (branche)', value: '/assets/aistudio/image_5b030f64.png'},
  {label: 'Légumes maraîchers', value: '/src/assets/images/product_legumes_niayes_1795871478140.jpg'},
];

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas indisponible'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Image invalide'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Lecture impossible'));
    reader.readAsDataURL(file);
  });
}

export function SellerDashboardPage({
  user,
  token,
  products,
  onUserUpdate,
  onRefreshProducts,
  onLogout,
}: SellerDashboardPageProps) {
  const [tab, setTab] = useState<'products' | 'orders' | 'sales' | 'profile'>('products');
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');

  // Product Form (Create or Edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Légumes');
  const [region, setRegion] = useState(user.location || 'Keur Massar');
  const [unit, setUnit] = useState('Caisse de 5 kg');
  const [priceCfa, setPriceCfa] = useState('3500');
  const [stock, setStock] = useState('25');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(IMAGE_PRESETS[0].value);
  const [savingProduct, setSavingProduct] = useState(false);

  // Profile Form
  const [farmName, setFarmName] = useState(user.farmName || '');
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone || '');
  const [location, setLocation] = useState(user.location || 'Keur Massar');
  const [profileSaved, setProfileSaved] = useState(false);

  const fetchSellerOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/seller/orders', {
        headers: {Authorization: `Bearer ${token}`},
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      }
    } catch {
      // ignore transient
    }
  }, [token]);

  useEffect(() => {
    fetchSellerOrders();
  }, [fetchSellerOrders]);

  const myProducts =
    user.role === 'admin'
      ? products
      : products.filter((p) => p.producerId === user.id);

  const resetProductForm = () => {
    setEditingId(null);
    setName('');
    setCategory('Légumes');
    setRegion(user.location || 'Keur Massar');
    setUnit('Caisse de 5 kg');
    setPriceCfa('3500');
    setStock('25');
    setDescription('');
    setImageUrl(IMAGE_PRESETS[0].value);
  };

  const handleEditProduct = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setCategory(p.category);
    setRegion(p.region);
    setUnit(p.unit);
    setPriceCfa(String(p.priceCfa));
    setStock(String(p.stock));
    setDescription(p.description);
    setImageUrl(p.imageUrl);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await compressImageFile(file);
      setImageUrl(dataUrl);
    } catch {
      setError('Format d’image non pris en charge. Utilisez JPG, PNG ou WebP.');
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSavingProduct(true);
    try {
      const endpoint = editingId
        ? `/api/seller/products/${editingId}`
        : '/api/seller/products';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          category,
          region,
          unit,
          priceCfa: Number(priceCfa),
          stock: Number(stock),
          description,
          imageUrl,
          featured: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erreur lors de la sauvegarde.');
      } else {
        resetProductForm();
        await onRefreshProducts();
      }
    } catch {
      setError('Erreur réseau.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const res = await fetch(`/api/seller/products/${productId}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${token}`},
    });
    if (res.ok) {
      await onRefreshProducts();
    }
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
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

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileSaved(false);
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({fullName, farmName, phone, location}),
    });
    if (res.ok) {
      const data = await res.json();
      onUserUpdate(data.user);
      setProfileSaved(true);
    }
  };

  const totalSalesCfa = orders.reduce((sum, o) => sum + o.totalCfa, 0);
  const totalUnitsSold = orders.reduce(
    (sum, o) => sum + o.items.reduce((acc, item) => acc + item.quantity, 0),
    0
  );

  return (
    <div className="bg-gradient-to-b from-[#F5F2E8]/60 via-[#F5F2E8]/25 to-white min-h-[75vh] text-[#174C35]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Top Seller Header */}
        <div className="p-6 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#79A85A] tracking-wide">
              Espace Agriculteur / Vendeur
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#174C35]">
              {user.farmName || user.fullName}
            </h1>
            <p className="text-xs text-[#2C4A3B]/80 mt-0.5">
              Zone : {user.location || 'Keur Massar'} · {user.email}
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/50 text-[#174C35] text-xs font-semibold hover:bg-[#F5F2E8] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Déconnexion</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 p-1.5 bg-[#F5F2E8] rounded-xl border border-[#174C35]/12 w-fit">
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'products'
                ? 'bg-[#174C35] text-white'
                : 'text-[#2C4A3B] hover:text-[#174C35]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Mes produits ({myProducts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'orders'
                ? 'bg-[#174C35] text-white'
                : 'text-[#2C4A3B] hover:text-[#174C35]'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Commandes reçues ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('sales')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'sales'
                ? 'bg-[#174C35] text-white'
                : 'text-[#2C4A3B] hover:text-[#174C35]'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Suivi des ventes</span>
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
            <span>Profil vendeur</span>
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
          >
            {error}
          </p>
        )}

        {/* TAB 1: Products CRUD + Photo Import/Modify/Delete */}
        {tab === 'products' && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <form
                onSubmit={handleSaveProduct}
                className="p-6 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#174C35]">
                    {editingId ? 'Modifier le produit' : 'Ajouter un produit à vendre'}
                  </h2>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="text-xs font-semibold text-[#2C4A3B] hover:text-[#174C35] cursor-pointer"
                    >
                      Annuler
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#174C35] mb-1">
                    Nom du produit
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex. Tomates fraîches de Keur Massar"
                    className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#174C35] mb-1">
                      Catégorie
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ProductCategory)}
                      className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
                    >
                      <option value="Fruits">Fruits</option>
                      <option value="Légumes">Légumes</option>
                      <option value="Produits frais">Produits frais</option>
                      <option value="Produits de saison">Produits de saison</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#174C35] mb-1">
                      Zone de localisation
                    </label>
                    <input
                      type="text"
                      required
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      placeholder="Keur Massar"
                      className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#174C35] mb-1">
                      Prix (FCFA)
                    </label>
                    <input
                      type="number"
                      min={50}
                      required
                      value={priceCfa}
                      onChange={(e) => setPriceCfa(e.target.value)}
                      className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] font-mono tabular-nums focus:bg-white focus:outline-none focus:border-[#174C35]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#174C35] mb-1">
                      Unité
                    </label>
                    <input
                      type="text"
                      required
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="kg, sac..."
                      className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#174C35] mb-1">
                      Quantité
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] font-mono tabular-nums focus:bg-white focus:outline-none focus:border-[#174C35]"
                    />
                  </div>
                </div>

                {/* Photo upload / modification / deletion */}
                <div className="p-3.5 rounded-xl bg-[#F5F2E8] border border-[#174C35]/12 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#174C35]">
                      Photo du produit
                    </span>
                    <button
                      type="button"
                      onClick={() => setImageUrl('/assets/aistudio/image_9e7ca5a6.png')}
                      className="text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      Supprimer la photo
                    </button>
                  </div>

                  <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#174C35]/12 bg-white">
                    <ProductVisual
                      imageUrl={imageUrl}
                      name={name || 'Aperçu'}
                      category={category}
                      className="w-full h-full"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#174C35] bg-white text-[#174C35] text-xs font-semibold hover:bg-[#174C35] hover:text-white transition-colors cursor-pointer">
                      <ImagePlus className="w-4 h-4" />
                      <span>Importer une photo</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>

                    <select
                      value={
                        IMAGE_PRESETS.some((p) => p.value === imageUrl)
                          ? imageUrl
                          : ''
                      }
                      onChange={(e) => {
                        if (e.target.value) setImageUrl(e.target.value);
                      }}
                      aria-label="Ou choisir une photo"
                      className="px-2.5 py-2 rounded-xl border border-[#174C35]/15 bg-white text-xs font-medium text-[#174C35]"
                    >
                      <option value="">Bibliothèque...</option>
                      {IMAGE_PRESETS.map((preset) => (
                        <option key={preset.value} value={preset.value}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#174C35] mb-1">
                    Description du produit
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Décrivez la fraîcheur, la récolte et la qualité..."
                    className="w-full px-3 py-2 rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProduct}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {savingProduct
                      ? 'Enregistrement...'
                      : editingId
                        ? 'Enregistrer les modifications'
                        : 'Publier le produit'}
                  </span>
                </button>
              </form>
            </div>

            {/* Seller Product List */}
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#174C35]">
                Vos produits publiés ({myProducts.length})
              </h2>

              {myProducts.length === 0 ? (
                <div className="p-10 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] text-center">
                  <div className="w-12 h-12 rounded-2xl bg-[#F5F2E8] flex items-center justify-center mx-auto mb-3">
                    <Package className="w-6 h-6 text-[#79A85A]" />
                  </div>
                  <p className="text-sm font-semibold text-[#174C35]">
                    Vous n’avez pas encore publié de produit
                  </p>
                  <p className="mt-1 text-xs text-[#2C4A3B]/80">
                    Utilisez le formulaire à gauche pour mettre vos premiers fruits et
                    légumes en ligne.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_6px_20px_-12px_rgba(23,76,53,0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-16 rounded-xl overflow-hidden border border-[#174C35]/12 shrink-0">
                          <ProductVisual
                            imageUrl={p.imageUrl}
                            name={p.name}
                            category={p.category}
                            className="w-full h-full"
                          />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[#79A85A]">
                            {p.category} · {p.region}
                          </p>
                          <p className="font-semibold text-[#174C35]">{p.name}</p>
                          <p className="text-xs text-[#2C4A3B] font-mono tabular-nums mt-0.5">
                            {formatCfa(p.priceCfa)} / {p.unit} · Stock : {p.stock}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditProduct(p)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#174C35]/15 text-xs font-semibold text-[#174C35] hover:bg-[#F5F2E8] transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Modifier</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          aria-label={`Supprimer ${p.name}`}
                          className="p-2 rounded-xl border border-[#174C35]/15 text-[#2C4A3B]/60 hover:text-red-600 hover:bg-red-50/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Orders Received */}
        {tab === 'orders' && (
          <div className="mt-6 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#174C35]/10">
              <h2 className="font-display text-lg font-semibold text-[#174C35]">
                Commandes reçues ({orders.length})
              </h2>
            </div>
            {orders.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#2C4A3B]/80">
                Aucune commande reçue pour vos produits pour le moment.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-[#174C35]/10 bg-[#F5F2E8]/70 text-xs text-[#2C4A3B]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Réf.</th>
                      <th className="py-3 px-4 font-semibold">Acheteur</th>
                      <th className="py-3 px-4 font-semibold">Produits</th>
                      <th className="py-3 px-4 font-semibold text-right">Montant</th>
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
                          {order.items
                            .map((i) => `${i.quantity}× ${i.productName}`)
                            .join(', ')}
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

        {/* TAB 3: Sales Analytics */}
        {tab === 'sales' && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="p-6 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)]">
              <p className="text-xs font-medium text-[#2C4A3B]/80">Ventes enregistrées</p>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-[#174C35]">
                {formatCfa(totalSalesCfa)}
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)]">
              <p className="text-xs font-medium text-[#2C4A3B]/80">Unités commandées</p>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-[#174C35]">
                {totalUnitsSold}
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)]">
              <p className="text-xs font-medium text-[#2C4A3B]/80">Produits actifs en ligne</p>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-[#79A85A]">
                {myProducts.length}
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: Seller Profile */}
        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 max-w-xl p-6 sm:p-8 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-[#174C35]">
              Profil producteur / ferme
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#174C35] mb-1">
                Nom de la ferme ou coopérative
              </label>
              <input
                type="text"
                required
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#174C35] mb-1">
                Nom du responsable
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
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
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
                />
              </div>
            </div>

            {profileSaved && (
              <p className="text-xs text-[#79A85A] font-semibold">
                Profil producteur mis à jour.
              </p>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 min-h-[42px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
            >
              Enregistrer
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
