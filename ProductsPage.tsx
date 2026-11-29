import {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Eye, Heart, Info, Plus, Search, X} from 'lucide-react';
import {Product, ProductCategory, User} from '../types';
import {formatCfa} from '../utils/format';
import {ProductVisual} from './ProductVisual';

interface ProductsPageProps {
  products: Product[];
  loading: boolean;
  user: User | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: 'Tous' | ProductCategory;
  onCategoryChange: (c: 'Tous' | ProductCategory) => void;
  selectedLocation: string;
  onLocationChange: (loc: string) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  selectedProduct: Product | null;
  onSelectProduct: (product: Product | null) => void;
  onToggleFavorite: (productId: string) => void;
}

const CATEGORIES: ('Tous' | ProductCategory)[] = [
  'Tous',
  'Fruits',
  'Légumes',
  'Produits frais',
  'Produits de saison',
];

export function ProductsPage({
  products,
  loading,
  user,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedLocation,
  onLocationChange,
  onAddToCart,
  selectedProduct,
  onSelectProduct,
  onToggleFavorite,
}: ProductsPageProps) {
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'inStock'>('all');
  const [maxPrice, setMaxPrice] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [modalQty, setModalQty] = useState(1);

  const locations = useMemo(() => {
    const set = new Set<string>(['Toutes']);
    products.forEach((p) => {
      if (p.region) set.add(p.region);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchCat = selectedCategory === 'Tous' || p.category === selectedCategory;
      const matchLoc =
        selectedLocation === 'Toutes' ||
        p.region.toLowerCase().includes(selectedLocation.toLowerCase());
      const matchStock = availabilityFilter === 'all' || p.stock > 0;
      const matchPrice =
        maxPrice === 'all' || p.priceCfa <= Number(maxPrice);
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q) ||
        p.producerName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchCat && matchLoc && matchStock && matchPrice && matchQuery;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.priceCfa - b.priceCfa);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.priceCfa - a.priceCfa);
    }
    return list;
  }, [
    products,
    selectedCategory,
    selectedLocation,
    availabilityFilter,
    maxPrice,
    searchQuery,
    sortBy,
  ]);

  const openModal = (product: Product) => {
    setModalQty(1);
    onSelectProduct(product);
  };

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#79A85A] tracking-wide mb-2">
              Marketplace agricole · Prix indicatifs en FCFA
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#174C35]">
              Catalogue des <em className="italic text-[#79A85A]">produits agricoles</em>
            </h1>
            <p className="mt-2.5 text-[#2C4A3B] text-sm sm:text-base">
              Fruits, légumes, produits frais et récoltes de saison directement proposés par
              les agriculteurs.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#F5F2E8] border border-[#174C35]/10 text-xs text-[#2C4A3B]">
            <Info className="w-4 h-4 text-[#174C35] shrink-0" />
            <span>
              Les fiches marquées « Démo » sont des produits de démonstration modifiables
              depuis l’espace vendeur.
            </span>
          </div>
        </div>

        {/* Category Tabs + Search + Location/Price/Availability Filters */}
        <div className="mt-8 space-y-4 pb-6 border-b border-[#174C35]/10">
          <div
            role="tablist"
            aria-label="Filtrer par catégorie"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F5F2E8] rounded-xl border border-[#174C35]/10 w-fit"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat)}
                  className={`px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#174C35] text-white'
                      : 'text-[#2C4A3B] hover:text-[#174C35]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-[#174C35]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Rechercher un produit, producteur, ville..."
                aria-label="Rechercher un produit"
                className="w-full pl-10 pr-3.5 py-2.5 min-h-[42px] text-sm rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
              />
            </div>

            <select
              value={selectedLocation}
              onChange={(e) => onLocationChange(e.target.value)}
              aria-label="Filtrer par localisation"
              className="px-3.5 py-2.5 min-h-[42px] text-sm rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35] cursor-pointer"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === 'Toutes' ? 'Localisation : Toutes' : loc}
                </option>
              ))}
            </select>

            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              aria-label="Filtrer par prix maximum"
              className="px-3.5 py-2.5 min-h-[42px] text-sm rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35] cursor-pointer"
            >
              <option value="all">Prix : Tous</option>
              <option value="2500">Moins de 2 500 FCFA</option>
              <option value="4000">Moins de 4 000 FCFA</option>
              <option value="6000">Moins de 6 000 FCFA</option>
            </select>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={availabilityFilter}
                onChange={(e) =>
                  setAvailabilityFilter(e.target.value as 'all' | 'inStock')
                }
                aria-label="Disponibilité"
                className="px-2.5 py-2 min-h-[42px] text-xs font-medium rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35] cursor-pointer"
              >
                <option value="all">Tout stock</option>
                <option value="inStock">En stock</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'default' | 'price-asc' | 'price-desc')
                }
                aria-label="Trier par prix"
                className="px-2.5 py-2 min-h-[42px] text-xs font-medium rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35] cursor-pointer"
              >
                <option value="default">Tri défaut</option>
                <option value="price-asc">Prix ↑</option>
                <option value="price-desc">Prix ↓</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <div
                key={idx}
                className="border border-[#174C35]/10 rounded-2xl overflow-hidden bg-white animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#F5F2E8]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-28 bg-[#F5F2E8] rounded" />
                  <div className="h-5 w-3/4 bg-[#F5F2E8] rounded" />
                  <div className="h-9 w-full bg-[#F5F2E8] rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-12 text-center py-16 px-6 rounded-2xl border border-[#174C35]/12 bg-[#F5F2E8]/70">
            <p className="font-display text-xl font-semibold text-[#174C35]">
              Aucun produit trouvé pour ces critères
            </p>
            <p className="mt-2 text-sm text-[#2C4A3B]">
              Modifiez la localisation, le prix ou réinitialisez les filtres.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('Tous');
                onLocationChange('Toutes');
                onSearchChange('');
                setMaxPrice('all');
                setAvailabilityFilter('all');
              }}
              className="mt-5 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product, idx) => {
              const isFav = Boolean(user?.favorites?.includes(product.id));
              const badgeText =
                product.stock <= 0
                  ? 'Épuisé'
                  : product.harvestSeason === 'Récolte du jour'
                    ? 'Frais'
                    : product.featured
                      ? 'Local'
                      : 'Disponible';
              return (
                <motion.article
                  key={product.id}
                  initial={{opacity: 0, y: 14}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.25, delay: Math.min(idx, 8) * 0.035, ease: [0.16, 1, 0.3, 1]}}
                  className="group flex flex-col bg-white border border-[#174C35]/10 rounded-2xl overflow-hidden shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgba(23,76,53,0.22)]"
                >
                  <div className="relative aspect-[4/3]">
                    <button
                      type="button"
                      onClick={() => openModal(product)}
                      className="block w-full h-full text-left cursor-pointer"
                    >
                      <ProductVisual
                        imageUrl={product.imageUrl}
                        name={product.name}
                        category={product.category}
                        className="w-full h-full"
                      />
                    </button>
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wide ${
                        product.stock <= 0
                          ? 'bg-red-600 text-white'
                          : badgeText === 'Frais'
                            ? 'bg-[#174C35] text-white'
                            : 'bg-[#E7A94B] text-[#174C35]'
                      }`}
                    >
                      {badgeText}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(product.id)}
                      aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                      className={`absolute top-3 right-3 w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                        isFav
                          ? 'bg-[#174C35] border-[#174C35] text-white'
                          : 'bg-white/95 border-[#174C35]/10 text-[#174C35] hover:bg-[#F5F2E8]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#2C4A3B]/80">
                        <span>{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.region}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            product.stock > 0
                              ? 'text-[#79A85A] font-semibold'
                              : 'text-red-600 font-semibold'
                          }
                        >
                          {product.stock > 0 ? `${product.stock} dispo.` : 'Épuisé'}
                        </span>
                      </div>

                      <h2 className="mt-2 text-base font-semibold text-[#174C35]">
                        {product.name}
                      </h2>
                      <p className="mt-1 text-xs text-[#2C4A3B]/75">
                        Vendeur : {product.producerName}
                      </p>
                      <p className="mt-2 text-sm text-[#2C4A3B] line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#174C35]/10 space-y-3">
                      <div className="flex items-baseline justify-between">
                        <span className="font-mono tabular-nums text-base font-bold text-[#174C35]">
                          {formatCfa(product.priceCfa)}
                        </span>
                        <span className="text-xs text-[#2C4A3B]/80">{product.unit}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openModal(product)}
                          aria-label={`Voir les détails de ${product.name}`}
                          className="p-2.5 min-h-[40px] rounded-xl border border-[#174C35]/15 text-[#174C35] hover:bg-[#F5F2E8] transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={product.stock === 0}
                          onClick={() => onAddToCart(product, 1)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#174C35] text-white text-xs font-semibold hover:bg-[#113A28] disabled:bg-[#F5F2E8] disabled:text-[#2C4A3B]/45 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Ajouter au panier</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-product-title"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.18}}
            className="fixed inset-0 z-50 bg-[#174C35]/45 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{opacity: 0, scale: 0.96, y: 10}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={{opacity: 0, scale: 0.96, y: 10}}
              transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
              className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden border border-[#174C35]/15 shadow-2xl"
            >
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="aspect-[4/3] md:aspect-auto md:h-full bg-[#F5F2E8]">
                <ProductVisual
                  imageUrl={selectedProduct.imageUrl}
                  name={selectedProduct.name}
                  category={selectedProduct.category}
                  className="w-full h-full"
                />
              </div>
              <div className="p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-semibold text-[#79A85A]">
                      {selectedProduct.category} · {selectedProduct.region}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(null)}
                      aria-label="Fermer la fiche produit"
                      className="p-1.5 rounded-lg text-[#2C4A3B] hover:bg-[#F5F2E8] hover:text-[#174C35] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <h2
                    id="modal-product-title"
                    className="mt-2 font-display text-2xl font-semibold text-[#174C35]"
                  >
                    {selectedProduct.name}
                  </h2>

                  <p className="mt-2 font-mono tabular-nums text-xl font-bold text-[#174C35]">
                    {formatCfa(selectedProduct.priceCfa)}{' '}
                    <span className="text-xs font-sans font-normal text-[#2C4A3B]/80">
                      / {selectedProduct.unit}
                    </span>
                  </p>

                  <p className="mt-4 text-sm text-[#2C4A3B] leading-relaxed">
                    {selectedProduct.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-[#174C35]/10 text-xs text-[#2C4A3B] space-y-1.5">
                    <p>Producteur : {selectedProduct.producerName}</p>
                    <p>Localisation : {selectedProduct.region}</p>
                    <p>Saisonnalité : {selectedProduct.harvestSeason}</p>
                    <p>
                      Disponibilité :{' '}
                      <span className="font-semibold text-[#174C35]">
                        {selectedProduct.stock > 0
                          ? `${selectedProduct.stock} unités disponibles`
                          : 'Temporairement épuisé'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <div className="flex items-center border border-[#174C35]/15 rounded-xl bg-[#F5F2E8]/40">
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      aria-label="Diminuer la quantité"
                      className="px-3 py-2 text-[#174C35] hover:bg-[#F5F2E8] rounded-l-xl cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 py-2 text-sm font-mono tabular-nums font-semibold text-[#174C35]">
                      {modalQty}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setModalQty((q) => Math.min(Math.max(1, selectedProduct.stock), q + 1))
                      }
                      aria-label="Augmenter la quantité"
                      className="px-3 py-2 text-[#174C35] hover:bg-[#F5F2E8] rounded-r-xl cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={selectedProduct.stock === 0}
                    onClick={() => {
                      onAddToCart(selectedProduct, modalQty);
                      onSelectProduct(null);
                    }}
                    className="flex-1 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] disabled:bg-[#F5F2E8] disabled:text-[#2C4A3B]/45 transition-colors cursor-pointer"
                  >
                    Ajouter au panier
                  </button>
                </div>
              </div>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
