import {FormEvent, useMemo, useState} from 'react';
import {motion} from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Heart,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Pause,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Store,
  Truck,
  UserPlus,
} from 'lucide-react';
import {PageId, Product, ProductCategory, User} from '../types';
import {formatCfa} from '../utils/format';
import {ProductVisual} from './ProductVisual';

interface HomePageProps {
  products: Product[];
  user: User | null;
  onNavigate: (page: PageId, authTab?: 'login' | 'register', sectionId?: string) => void;
  onSearchProducts: (
    query: string,
    category?: 'Tous' | ProductCategory,
    location?: string
  ) => void;
  onFilterCategory: (category: 'Tous' | ProductCategory) => void;
  onFilterByLocation: (region: string) => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onToggleFavorite: (productId: string) => void;
}

const POPULAR_SEARCHES = [
  'Tomates',
  'Pommes de terre',
  'Oignons',
  'Carottes',
  'Citrons',
  'Mangues',
  'Bananes',
  'Keur Massar',
];

export function HomePage({
  products,
  user,
  onNavigate,
  onSearchProducts,
  onFilterCategory,
  onFilterByLocation,
  onAddToCart,
  onSelectProduct,
  onToggleFavorite,
}: HomePageProps) {
  const [heroSearch, setHeroSearch] = useState('');
  const [heroCategory, setHeroCategory] = useState<'Tous' | ProductCategory>('Tous');
  const [heroLocation, setHeroLocation] = useState('Toutes');
  const [marqueePaused, setMarqueePaused] = useState(false);

  const locations = useMemo(() => {
    const set = new Set<string>(['Toutes']);
    products.forEach((p) => {
      if (p.region) set.add(p.region);
    });
    return Array.from(set);
  }, [products]);

  const popularProducts = useMemo(() => {
    const featured = products.filter((p) => p.featured);
    const others = products.filter((p) => !p.featured);
    return [...featured, ...others].slice(0, 8);
  }, [products]);

  const marqueeProducts = useMemo(
    () => products.filter((p) => p.imageUrl && !p.imageUrl.startsWith('svg:')),
    [products]
  );

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    onSearchProducts(heroSearch.trim(), heroCategory, heroLocation);
  };

  const categoryCards = [
    {
      title: 'Fruits',
      subtitle: 'Mangues Kent, bananes, oranges, citrons verts',
      imageUrl: '/src/assets/images/product_mangues_kent_1795871475451.jpg',
      onClick: () => onFilterCategory('Fruits'),
    },
    {
      title: 'Légumes',
      subtitle: 'Tomates, oignons violets, carottes, aubergines',
      imageUrl: '/src/assets/images/product_tomates_fraiches_1795872507977.jpg',
      onClick: () => onFilterCategory('Légumes'),
    },
    {
      title: 'Produits agricoles',
      subtitle: 'Arachides, paniers maraîchers & récoltes du terroir',
      imageUrl: '/src/assets/images/product_arachide_bio_1795871476568.jpg',
      onClick: () => onFilterCategory('Produits frais'),
    },
    {
      title: 'Céréales',
      subtitle: 'Riz local de la Vallée & productions vivrières',
      imageUrl: '/src/assets/images/product_riz_vallee_1795871476291.jpg',
      onClick: () => onFilterCategory('Tous'),
    },
    {
      title: 'Autres produits disponibles',
      subtitle: 'Pastèques de Louga, papayes Solo & récoltes de saison',
      imageUrl: '/src/assets/images/product_pasteque_papaye_1795872510093.jpg',
      onClick: () => onFilterCategory('Produits de saison'),
    },
  ];

  const producers = [
    {
      name: 'Ferme Diop & Fils',
      zone: 'Keur Massar · Dakar',
      filterKey: 'Keur Massar',
      imageUrl: '/src/assets/images/hero_sen_agricole_1795871475714.jpg',
      availableProducts: 'Tomates grappes, carottes, aubergines, papayes Solo',
      count: products.filter((p) =>
        p.region.toLowerCase().includes('keur massar') ||
        p.region.toLowerCase().includes('dakar')
      ).length,
    },
    {
      name: 'Coopérative Potou',
      zone: 'Zone des Niayes',
      filterKey: 'Niayes',
      imageUrl: '/src/assets/images/about_coop_ferme_1795871478612.jpg',
      availableProducts: 'Oignons violets, pommes de terre, choux & maraîchage',
      count: products.filter((p) => p.region.toLowerCase().includes('niayes')).length,
    },
    {
      name: 'Vergers du Sud',
      zone: 'Ziguinchor · Casamance',
      filterKey: 'Casamance',
      imageUrl: '/src/assets/images/product_mangues_kent_1795871475451.jpg',
      availableProducts: 'Mangues Kent sans fibres, bananes douces',
      count: products.filter((p) => p.region.toLowerCase().includes('casamance')).length,
    },
    {
      name: 'GIE Terroir Ndiambour',
      zone: 'Louga · Thiès · Saloum',
      filterKey: 'Louga',
      imageUrl: '/src/assets/images/product_legumes_niayes_1795871478140.jpg',
      availableProducts: 'Pastèques sucrées de Louga, oranges & citrons verts',
      count: products.filter(
        (p) =>
          p.region.toLowerCase().includes('louga') ||
          p.region.toLowerCase().includes('thiès') ||
          p.region.toLowerCase().includes('saloum')
      ).length,
    },
  ];

  const advantages = [
    {
      icon: Sprout,
      title: 'Achat direct auprès des producteurs',
      text: 'Commandez directement auprès des exploitations familiales et coopératives du Sénégal sans intermédiaires coûteux.',
    },
    {
      icon: Leaf,
      title: 'Produits frais et locaux',
      text: 'Des récoltes cueillies à maturité à Keur Massar, dans les Niayes, au Saloum et en Casamance.',
    },
    {
      icon: ShoppingBag,
      title: 'Facilité de recherche et de commande',
      text: 'Filtrez par produit, catégorie ou région, ajoutez au panier et validez votre commande en quelques clics.',
    },
    {
      icon: ShieldCheck,
      title: 'Soutien à l’agriculture sénégalaise',
      text: 'Chaque panier valorise le travail de nos agriculteurs locaux et assure une rémunération plus juste.',
    },
  ];

  const buyerSteps = [
    {
      step: '01',
      icon: Search,
      title: 'Rechercher les produits',
      text: 'Parcourez le catalogue par nom, catégorie ou zone géographique du Sénégal.',
    },
    {
      step: '02',
      icon: Store,
      title: 'Choisir un producteur et ajouter au panier',
      text: 'Consultez la provenance, le prix en FCFA et ajoutez les quantités souhaitées.',
    },
    {
      step: '03',
      icon: Truck,
      title: 'Contacter ou finaliser sa commande',
      text: 'Validez votre commande avec livraison à domicile, retrait à Keur Massar ou contact WhatsApp.',
    },
  ];

  const sellerSteps = [
    {
      step: '01',
      icon: UserPlus,
      title: 'Créer son compte',
      text: 'Inscrivez-vous gratuitement en tant qu’agriculteur ou producteur en moins de 2 minutes.',
    },
    {
      step: '02',
      icon: Plus,
      title: 'Publier ses produits',
      text: 'Ajoutez vos fruits et légumes avec photos, prix en FCFA, unité et zone de récolte.',
    },
    {
      step: '03',
      icon: MessageCircle,
      title: 'Recevoir des demandes de clients',
      text: 'Suivez vos commandes et échangez directement avec les acheteurs particuliers et pros.',
    },
  ];

  return (
    <div className="bg-white text-[#174C35]">
      {/* 1. Hero Section (Split Left Text / Right Photo + Floating Trust Markers) */}
      <section className="relative bg-gradient-to-b from-[#F5F2E8] via-[#F9F7F0] to-white border-b border-[#174C35]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-14 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Text Column */}
            <motion.div
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.38, ease: [0.16, 1, 0.3, 1]}}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-xs font-semibold text-[#174C35]/80 tracking-wide mb-3">
                Marketplace agricole du Sénégal · Dakar & Keur Massar
              </p>

              <h1
                className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold text-[#174C35] tracking-tight leading-[1.08]"
                style={{textWrap: 'balance'}}
              >
                Du champ à votre panier,{' '}
                <span className="italic text-[#79A85A]">naturellement.</span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#2C4A3B] leading-relaxed max-w-xl">
                SEN AGRICOLE vous connecte directement aux producteurs locaux pour acheter
                et vendre des produits frais, de qualité et cultivés au Sénégal.
              </p>

              {/* Primary Dual Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('produits')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[46px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] shadow-[0_10px_24px_-6px_rgba(23,76,53,0.45)] transition-all cursor-pointer whitespace-nowrap active:scale-[0.98]"
                >
                  <ShoppingBag className="w-4 h-4 text-[#E7A94B]" />
                  <span>Acheter nos produits</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(user?.role === 'seller' ? 'vendeur' : 'connexion', 'register')
                  }
                  className="inline-flex items-center gap-2 px-5 py-3.5 min-h-[46px] rounded-xl border border-[#174C35]/25 bg-white text-[#174C35] text-sm font-semibold hover:bg-[#F5F2E8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sprout className="w-4 h-4 text-[#79A85A]" />
                  <span>Vendre mes produits</span>
                </button>
              </div>

              {/* Clean Trust Strip */}
              <div className="mt-8 pt-6 border-t border-[#174C35]/10 grid grid-cols-3 gap-4 max-w-lg">
                <div>
                  <p className="font-mono tabular-nums text-lg font-semibold text-[#174C35]">
                    100 % frais
                  </p>
                  <p className="text-xs text-[#2C4A3B]/80 mt-0.5">Récoltes du jour</p>
                </div>
                <div>
                  <p className="font-mono tabular-nums text-lg font-semibold text-[#174C35]">
                    {products.length}+ lots
                  </p>
                  <p className="text-xs text-[#2C4A3B]/80 mt-0.5">Producteurs locaux</p>
                </div>
                <div>
                  <p className="font-mono tabular-nums text-lg font-semibold text-[#174C35]">
                    24h Dakar
                  </p>
                  <p className="text-xs text-[#2C4A3B]/80 mt-0.5">Relais Keur Massar</p>
                </div>
              </div>
            </motion.div>

            {/* Right Image Column with Subtle Floating Visual Elements */}
            <motion.div
              initial={{opacity: 0, scale: 0.98, y: 12}}
              animate={{opacity: 1, scale: 1, y: 0}}
              transition={{duration: 0.44, delay: 0.06, ease: [0.16, 1, 0.3, 1]}}
              className="lg:col-span-6 relative"
            >
              <div className="group relative rounded-2xl overflow-hidden border border-[#174C35]/12 bg-[#F5F2E8] shadow-[0_24px_50px_-18px_rgba(23,76,53,0.28)] aspect-[4/3] lg:aspect-[5/4]">
                <img
                  src="/src/assets/images/hero_sen_agricole_1795871475714.jpg"
                  alt="Producteurs sénégalais et récoltes fraîches de fruits et légumes sur SEN AGRICOLE"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#174C35]/45 via-transparent to-transparent"
                />
              </div>

              {/* Floating Visual Element 1: Top Left */}
              <motion.div
                initial={{opacity: 0, y: -8}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.4, delay: 0.22}}
                className="hidden sm:flex items-center gap-2.5 absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.2)]"
              >
                <div className="w-8 h-8 rounded-lg bg-[#79A85A]/20 flex items-center justify-center text-[#174C35]">
                  <Leaf className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#174C35]">Produits 100 % frais</p>
                  <p className="text-[11px] text-[#2C4A3B]/80">Cueillis à maturité</p>
                </div>
              </motion.div>

              {/* Floating Visual Element 2: Top Right */}
              <motion.div
                initial={{opacity: 0, y: -8}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.4, delay: 0.3}}
                className="hidden sm:flex items-center gap-2.5 absolute top-4 right-4 bg-[#174C35] text-white px-3.5 py-2.5 rounded-xl shadow-[0_10px_28px_-14px_rgba(23,76,53,0.45)]"
              >
                <Truck className="w-4 h-4 text-[#E7A94B] shrink-0" />
                <div>
                  <p className="text-xs font-semibold">Livraison & Proximité</p>
                  <p className="text-[11px] text-white/80">Point relais Keur Massar</p>
                </div>
              </motion.div>

              {/* Floating Visual Element 3: Bottom Left */}
              <motion.div
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.4, delay: 0.38}}
                className="hidden sm:flex items-center gap-2.5 absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.2)]"
              >
                <div className="w-8 h-8 rounded-lg bg-[#E7A94B]/25 flex items-center justify-center text-[#174C35]">
                  <Sprout className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#174C35]">Producteurs locaux</p>
                  <p className="text-[11px] text-[#2C4A3B]/80">Niayes · Casamance · Saloum</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Search Bar Section placed right under Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 lg:-mt-10 relative z-20">
        <div className="bg-white rounded-2xl border border-[#174C35]/12 p-4 sm:p-6 shadow-[0_18px_40px_-14px_rgba(23,76,53,0.16)]">
          <form
            onSubmit={handleHeroSearch}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
          >
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#174C35]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Quel produit recherchez-vous ?"
                aria-label="Quel produit recherchez-vous ?"
                className="w-full pl-10 pr-3.5 py-3 min-h-[46px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={heroCategory}
                onChange={(e) =>
                  setHeroCategory(e.target.value as 'Tous' | ProductCategory)
                }
                aria-label="Sélectionner une catégorie"
                className="w-full px-3.5 py-3 min-h-[46px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35] cursor-pointer"
              >
                <option value="Tous">Toutes les catégories</option>
                <option value="Fruits">Fruits</option>
                <option value="Légumes">Légumes</option>
                <option value="Produits frais">Produits frais</option>
                <option value="Produits de saison">Produits de saison</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={heroLocation}
                onChange={(e) => setHeroLocation(e.target.value)}
                aria-label="Sélectionner une localisation"
                className="w-full px-3.5 py-3 min-h-[46px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35] cursor-pointer"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === 'Toutes' ? 'Toutes les zones' : loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                <span>Rechercher</span>
              </button>
            </div>
          </form>

          {/* Popular Search Suggestions */}
          <div className="mt-4 pt-3.5 border-t border-[#174C35]/10 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
            <span className="font-semibold text-[#2C4A3B]/80">
              Recherches populaires :
            </span>
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onSearchProducts(term)}
                className="px-2.5 py-1 rounded-lg bg-[#F5F2E8] text-[#174C35] font-medium hover:bg-[#79A85A]/25 transition-colors cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Section Catégories (5 visual photo cards) */}
      <section
        id="categories"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#79A85A] tracking-wide mb-1.5">
              Filières agricoles du Sénégal
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174C35]">
              Explorez par <span className="italic text-[#79A85A]">catégorie</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('produits')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174C35] hover:text-[#79A85A] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>Tout le catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {categoryCards.map((cat, idx) => (
            <motion.button
              key={cat.title}
              type="button"
              initial={{opacity: 0, y: 14}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.15}}
              transition={{duration: 0.28, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1]}}
              whileTap={{scale: 0.98}}
              onClick={cat.onClick}
              className="group text-left rounded-2xl overflow-hidden border border-[#174C35]/10 bg-white shadow-[0_6px_20px_-10px_rgba(23,76,53,0.12)] hover:-translate-y-1 hover:border-[#79A85A] transition-all duration-200 cursor-pointer flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5F2E8]">
                <img
                  src={cat.imageUrl}
                  alt={cat.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.06]"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[#174C35] group-hover:text-[#79A85A] transition-colors">
                    {cat.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#2C4A3B]/80 leading-relaxed">
                    {cat.subtitle}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#174C35]">
                  <span>Découvrir</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* 4. Section Produits Populaires (4-col desktop / 2 tablet / 1-2 mobile) */}
      <section className="bg-[#F5F2E8]/65 border-y border-[#174C35]/10 py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#174C35]/75 tracking-wide mb-1.5">
                Récoltes sélectionnées · Prix directs en FCFA
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174C35]">
                Produits <span className="italic text-[#79A85A]">populaires</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('produits')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#174C35]/15 text-xs sm:text-sm font-semibold text-[#174C35] hover:bg-[#174C35] hover:text-white transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>Voir tous les produits</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularProducts.map((product, idx) => {
              const isFav = Boolean(user?.favorites?.includes(product.id));
              const statusTag =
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
                  initial={{opacity: 0, y: 16}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 0.1}}
                  transition={{duration: 0.28, delay: (idx % 4) * 0.04, ease: [0.16, 1, 0.3, 1]}}
                  className="group flex flex-col bg-white border border-[#174C35]/10 rounded-2xl overflow-hidden shadow-[0_8px_24px_-12px_rgba(23,76,53,0.14)] hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgba(23,76,53,0.22)] transition-all duration-200"
                >
                  <div className="relative aspect-[4/3]">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="block w-full h-full text-left cursor-pointer"
                    >
                      <ProductVisual
                        imageUrl={product.imageUrl}
                        name={product.name}
                        category={product.category}
                        className="w-full h-full"
                      />
                    </button>

                    {/* Subtle Top-Left Status Label */}
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wide ${
                        product.stock <= 0
                          ? 'bg-red-600 text-white'
                          : statusTag === 'Frais'
                            ? 'bg-[#174C35] text-white'
                            : 'bg-[#E7A94B] text-[#174C35]'
                      }`}
                    >
                      {statusTag}
                    </span>

                    {/* Favorite Button */}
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

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-[#2C4A3B]/80">
                        <MapPin className="w-3.5 h-3.5 text-[#79A85A] shrink-0" />
                        <span className="truncate">{product.region}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{product.category}</span>
                      </div>

                      <h3 className="mt-1.5 text-base font-semibold text-[#174C35] leading-snug">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#2C4A3B]/75 truncate">
                        {product.producerName}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-[#174C35]/10 space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono tabular-nums text-base font-bold text-[#174C35]">
                          {formatCfa(product.priceCfa)}
                        </span>
                        <span className="text-[11px] text-[#2C4A3B]/80 truncate">
                          {product.unit}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          aria-label={`Voir les détails de ${product.name}`}
                          className="p-2.5 min-h-[40px] rounded-xl border border-[#174C35]/15 text-[#174C35] hover:bg-[#F5F2E8] transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={product.stock === 0}
                          onClick={() => onAddToCart(product)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#174C35] text-white text-xs font-semibold hover:bg-[#113A28] disabled:bg-[#F5F2E8] disabled:text-[#2C4A3B]/45 transition-colors cursor-pointer active:scale-[0.98]"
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
        </div>
      </section>

      {/* 4.5 Left-to-Right Animated Harvest Marquee */}
      {marqueeProducts.length > 0 && (
        <section
          aria-label="Défilé des récoltes fraîches"
          className="bg-white border-b border-[#174C35]/10 py-10 overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#174C35]">
                Arrivages en <span className="italic text-[#79A85A]">direct des champs</span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#2C4A3B]/80">
                Cliquez sur une récolte qui défile pour consulter sa fiche complète.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMarqueePaused((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/60 text-xs font-semibold text-[#174C35] hover:bg-[#F5F2E8] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
            >
              {marqueePaused ? (
                <>
                  <PlayIcon />
                  <span>Reprendre</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#174C35]" />
                  <span>Mettre en pause</span>
                </>
              )}
            </button>
          </div>

          <div
            className={`relative marquee-container overflow-hidden ${
              marqueePaused ? 'marquee-paused' : ''
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-10 bg-gradient-to-r from-white to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 z-10 bg-gradient-to-l from-white to-transparent"
            />

            <div className="animate-scroll-ltr flex items-stretch gap-5 px-2">
              {[...marqueeProducts, ...marqueeProducts].map((product, idx) => (
                <button
                  key={`${product.id}-${idx}`}
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="group w-56 sm:w-64 shrink-0 text-left rounded-2xl border border-[#174C35]/10 bg-[#F5F2E8]/40 overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-[#79A85A] hover:shadow-md cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#F5F2E8]">
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      name={product.name}
                      category={product.category}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="text-[11px] text-[#79A85A] font-semibold truncate">
                      {product.region} · {product.category}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#174C35] truncate">
                      {product.name}
                    </p>
                    <p className="mt-1 font-mono tabular-nums text-xs font-bold text-[#174C35]">
                      {formatCfa(product.priceCfa)}{' '}
                      <span className="font-sans font-normal text-[#2C4A3B]/75">
                        / {product.unit}
                      </span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Section Producteurs (« Derrière chaque produit, un producteur. ») */}
      <section className="bg-[#F5F2E8] py-14 lg:py-16 border-b border-[#174C35]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#174C35]/75 tracking-wide mb-1.5">
                Visages de nos terroirs
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174C35]">
                Derrière chaque produit,{' '}
                <span className="italic text-[#79A85A]">un producteur.</span>
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#2C4A3B]">
                Découvrez les fermes, vergers et coopératives partenaires qui nourrissent nos
                familles chaque jour.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('agriculteurs')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#174C35] hover:text-[#79A85A] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <MapPin className="w-4 h-4" />
              <span>Carte interactive du Sénégal</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {producers.map((producer, idx) => (
              <motion.div
                key={producer.name}
                initial={{opacity: 0, y: 16}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.15}}
                transition={{duration: 0.28, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1]}}
                className="group rounded-2xl overflow-hidden bg-white border border-[#174C35]/10 shadow-[0_8px_22px_-12px_rgba(23,76,53,0.14)] flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-[#F5F2E8]">
                    <img
                      src={producer.imageUrl}
                      alt={`${producer.name} — ${producer.zone}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-semibold text-[#79A85A]">{producer.zone}</p>
                    <h3 className="mt-1 text-lg font-semibold text-[#174C35]">
                      {producer.name}
                    </h3>
                    <p className="mt-2 text-xs text-[#2C4A3B] leading-relaxed">
                      {producer.availableProducts}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#174C35]/10 flex items-center justify-between gap-2">
                  <span className="font-mono tabular-nums text-xs font-medium text-[#2C4A3B]/80">
                    {producer.count} lot(s) actif(s)
                  </span>
                  <button
                    type="button"
                    onClick={() => onFilterByLocation(producer.filterKey)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#174C35] text-white text-xs font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
                  >
                    <span>Voir les produits</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Pourquoi SEN AGRICOLE ? (4 advantages) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold text-[#79A85A] tracking-wide mb-1.5">
            Nos engagements
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174C35]">
            Pourquoi <span className="italic text-[#79A85A]">SEN AGRICOLE ?</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {advantages.map((adv, idx) => {
            const Icon = adv.icon;
            return (
              <motion.div
                key={adv.title}
                initial={{opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.15}}
                transition={{duration: 0.28, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1]}}
                className="p-6 rounded-2xl border border-[#174C35]/10 bg-[#F5F2E8]/60 hover:-translate-y-0.5 transition-transform duration-200"
              >
                <div className="w-11 h-11 rounded-xl bg-[#174C35] text-[#E7A94B] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#174C35]">{adv.title}</h3>
                <p className="mt-2 text-sm text-[#2C4A3B] leading-relaxed">{adv.text}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 7. Section Comment ça marche ? (3 steps Buyers + 3 steps Sellers) */}
      <section
        id="comment-ca-marche"
        className="bg-[#F5F2E8]/55 border-y border-[#174C35]/10 py-14 lg:py-16 scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold text-[#79A85A] tracking-wide mb-1.5">
              Simple, rapide et transparent
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174C35]">
              Comment ça <span className="italic text-[#79A85A]">marche ?</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Acheteurs */}
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#174C35]/10 shadow-xs">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#174C35]/10">
                <h3 className="font-display text-xl font-semibold text-[#174C35]">
                  Pour les acheteurs
                </h3>
                <span className="text-xs font-semibold text-[#79A85A]">3 étapes simples</span>
              </div>
              <div className="space-y-5">
                {buyerSteps.map((s) => {
                  const Icon = s.icon;
                  return (
                    <div key={s.step} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-[#F5F2E8] border border-[#174C35]/15 flex items-center justify-center shrink-0 text-[#174C35]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#79A85A]">
                          Étape {s.step}
                        </p>
                        <h4 className="text-sm sm:text-base font-semibold text-[#174C35]">
                          {s.title}
                        </h4>
                        <p className="mt-1 text-xs sm:text-sm text-[#2C4A3B] leading-relaxed">
                          {s.text}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Vendeurs */}
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#174C35]/10 shadow-xs">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#174C35]/10">
                <h3 className="font-display text-xl font-semibold text-[#174C35]">
                  Pour les vendeurs & producteurs
                </h3>
                <span className="text-xs font-semibold text-[#E7A94B]">Vente directe</span>
              </div>
              <div className="space-y-5">
                {sellerSteps.map((s) => {
                  const Icon = s.icon;
                  return (
                    <div key={s.step} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-[#174C35] flex items-center justify-center shrink-0 text-[#E7A94B]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#79A85A]">
                          Étape {s.step}
                        </p>
                        <h4 className="text-sm sm:text-base font-semibold text-[#174C35]">
                          {s.title}
                        </h4>
                        <p className="mt-1 text-xs sm:text-sm text-[#2C4A3B] leading-relaxed">
                          {s.text}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Section Appel à l'action (Grand bandeau vert forêt #174C35) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <div className="rounded-3xl bg-[#174C35] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-[0_22px_48px_-18px_rgba(23,76,53,0.45)]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#E7A94B] tracking-wide mb-2">
              Espace Agriculteurs & Coopératives
            </p>
            <h2
              className="font-display text-2xl sm:text-4xl font-semibold text-white leading-tight"
              style={{textWrap: 'balance'}}
            >
              Vous êtes producteur ? Faites connaître vos produits.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed">
              Rejoignez SEN AGRICOLE et connectez-vous à de nouveaux acheteurs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                onNavigate(user?.role === 'seller' ? 'vendeur' : 'connexion', 'register')
              }
              className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[46px] rounded-xl bg-[#E7A94B] text-[#174C35] text-sm font-bold hover:bg-[#eab35f] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sprout className="w-4 h-4" />
              <span>Devenir vendeur</span>
            </button>
          </div>
        </div>
      </section>

      {/* 9. Inline À propos & Contact / Localisation Summary */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* À propos card */}
          <div className="lg:col-span-6 p-7 sm:p-8 rounded-2xl bg-[#F5F2E8] border border-[#174C35]/10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#79A85A] tracking-wide mb-2">
                À propos de SEN AGRICOLE
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#174C35]">
                Valoriser l’agriculture locale et rapprocher les terroirs des foyers
              </h2>
              <p className="mt-3 text-sm text-[#2C4A3B] leading-relaxed">
                Notre vision est de faciliter les échanges entre producteurs et acheteurs,
                valoriser les produits agricoles locaux et rendre le commerce agricole plus
                accessible sur tout le territoire sénégalais.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-[#174C35]/10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('apropos')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#174C35] text-white text-xs font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
              >
                <span>Découvrir notre histoire</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('agriculteurs')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#174C35]/20 bg-white text-[#174C35] text-xs font-semibold hover:bg-[#F5F2E8] transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#79A85A]" />
                <span>Zones & producteurs</span>
              </button>
            </div>
          </div>

          {/* Contact & Localisation card */}
          <div className="lg:col-span-6 p-7 sm:p-8 rounded-2xl bg-white border border-[#174C35]/12 shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#79A85A] tracking-wide mb-2">
                Contact & Localisation
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#174C35]">
                Une équipe à votre écoute à Keur Massar
              </h2>
              <div className="mt-4 space-y-3 text-sm text-[#2C4A3B]">
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#174C35] shrink-0" />
                  <span className="font-mono tabular-nums font-medium">78 485 73 24</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#174C35] shrink-0" />
                  <span className="break-all">seyeboubacar221ss@gmail.com</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#174C35] shrink-0" />
                  <span>Dakar, Keur Massar, Sénégal</span>
                </p>
              </div>
            </div>
            <div className="mt-6 pt-5 border-t border-[#174C35]/10 flex flex-wrap items-center gap-3">
              <a
                href="https://wa.me/221784857324?text=Bonjour%20SEN%20AGRICOLE%2C%20je%20souhaite%20des%20informations."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#79A85A] text-white text-xs font-semibold hover:bg-[#69954c] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp 78 485 73 24</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#174C35]/20 text-[#174C35] text-xs font-semibold hover:bg-[#F5F2E8] transition-colors cursor-pointer"
              >
                <span>Formulaire & carte</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5 text-[#174C35] fill-current"
      aria-hidden="true"
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
