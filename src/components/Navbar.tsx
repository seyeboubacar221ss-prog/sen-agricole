import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Menu, ShoppingBag, User as UserIcon, X} from 'lucide-react';
import {PageId, User} from '../types';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId, authTab?: 'login' | 'register', sectionId?: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: User | null;
}

export function Navbar({
  currentPage,
  onNavigate,
  cartCount,
  onOpenCart,
  user,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState<string | null>(null);

  const navItems: {id: PageId; label: string; sectionId?: string}[] = [
    {id: 'accueil', label: 'Accueil'},
    {id: 'produits', label: 'Nos produits'},
    {id: 'accueil', label: 'Catégories', sectionId: 'categories'},
    {id: 'accueil', label: 'Comment ça marche ?', sectionId: 'comment-ca-marche'},
    {id: 'apropos', label: 'À propos'},
    {id: 'contact', label: 'Contact'},
  ];

  const handleNav = (
    page: PageId,
    authTab?: 'login' | 'register',
    sectionId?: string
  ) => {
    setActiveAnchor(sectionId || null);
    onNavigate(page, authTab, sectionId);
    setMobileMenuOpen(false);
  };

  const handleAccountNav = () => {
    if (!user) {
      handleNav('connexion', 'login');
    } else if (user.role === 'seller') {
      handleNav('vendeur');
    } else if (user.role === 'admin') {
      handleNav('admin');
    } else {
      handleNav('client');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#174C35]/10 shadow-[0_4px_20px_-8px_rgba(23,76,53,0.1)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Logo SEN AGRICOLE */}
        <button
          type="button"
          onClick={() => handleNav('accueil')}
          className="inline-flex items-center gap-2.5 font-display text-lg sm:text-xl font-bold tracking-tight text-[#174C35] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_13.52.54_f1aa17ee.jpeg"
            alt="Logo SEN AGRICOLE"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover border border-[#79A85A]/50 shrink-0"
          />
          <span>SEN AGRICOLE</span>
        </button>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden xl:flex items-center gap-6 text-[13.5px] font-medium"
        >
          {navItems.map((item) => {
            const key = item.sectionId ? `${item.id}-${item.sectionId}` : item.id;
            const isActive = item.sectionId
              ? currentPage === 'accueil' && activeAnchor === item.sectionId
              : currentPage === item.id && !activeAnchor;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleNav(item.id, undefined, item.sectionId)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#174C35] font-semibold'
                    : 'text-[#2D4B3C] hover:text-[#174C35]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="sen-nav-underline"
                    transition={{type: 'spring', stiffness: 420, damping: 32}}
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#79A85A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Auth buttons + Panier with counter */}
        <div className="flex items-center gap-2.5 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={handleAccountNav}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8] text-[#174C35] text-xs font-semibold hover:bg-[#EAE5D5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5 text-[#174C35]" />
              <span className="max-w-[130px] truncate">
                {user.role === 'seller'
                  ? 'Espace Vendeur'
                  : user.role === 'admin'
                    ? 'Admin'
                    : user.fullName.split(' ')[0]}
              </span>
            </button>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNav('connexion', 'login')}
                className="px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold text-[#174C35] hover:bg-[#F5F2E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Connexion
              </button>
              <button
                type="button"
                onClick={() => handleNav('connexion', 'register')}
                className="px-3.5 py-2 min-h-[40px] rounded-xl border border-[#174C35]/25 bg-[#F5F2E8]/70 text-[#174C35] text-xs font-semibold hover:bg-[#F5F2E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Inscription
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Ouvrir le panier (${cartCount} articles)`}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl bg-[#174C35] text-white text-xs sm:text-sm font-semibold hover:bg-[#113A28] shadow-[0_6px_14px_-4px_rgba(23,76,53,0.38)] transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Panier</span>
            <motion.span
              key={cartCount}
              initial={{scale: 0.78}}
              animate={{scale: 1}}
              transition={{type: 'spring', stiffness: 480, damping: 22}}
              className="font-mono tabular-nums text-[11px] font-bold bg-[#E7A94B] text-[#174C35] px-1.5 py-0.5 rounded-md inline-block"
            >
              {cartCount}
            </motion.span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileMenuOpen}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#174C35]/15 text-[#174C35] hover:bg-[#F5F2E8] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{opacity: 0, y: -8}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -8}}
            transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            aria-label="Navigation mobile"
            className="xl:hidden border-t border-[#174C35]/10 bg-white px-4 py-3 space-y-1 shadow-lg"
          >
            {navItems.map((item) => {
              const key = item.sectionId ? `${item.id}-${item.sectionId}` : item.id;
              const isActive = item.sectionId
                ? currentPage === 'accueil' && activeAnchor === item.sectionId
                : currentPage === item.id && !activeAnchor;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleNav(item.id, undefined, item.sectionId)}
                  className={`w-full text-left px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#F5F2E8] text-[#174C35] font-semibold'
                      : 'text-[#2D4B3C] hover:bg-[#F5F2E8]/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <div className="pt-2.5 mt-2 border-t border-[#174C35]/10 grid grid-cols-2 gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={handleAccountNav}
                  className="col-span-2 px-3 py-2.5 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold cursor-pointer"
                >
                  {user.role === 'seller'
                    ? 'Mon espace vendeur'
                    : user.role === 'admin'
                      ? 'Espace administrateur'
                      : 'Mon espace client'}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleNav('connexion', 'login')}
                    className="px-3 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/20 text-[#174C35] text-sm font-medium cursor-pointer"
                  >
                    Connexion
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('connexion', 'register')}
                    className="px-3 py-2.5 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold cursor-pointer"
                  >
                    Inscription
                  </button>
                </>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
