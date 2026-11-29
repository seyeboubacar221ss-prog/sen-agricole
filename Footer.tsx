import {useState} from 'react';
import {X} from 'lucide-react';
import {PageId, ProductCategory} from '../types';

interface FooterProps {
  onNavigate: (page: PageId, authTab?: 'login' | 'register', sectionId?: string) => void;
  onFilterCategory: (category: 'Tous' | ProductCategory) => void;
}

export function Footer({onNavigate, onFilterCategory}: FooterProps) {
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);

  return (
    <footer className="bg-[#174C35] text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/15">
          {/* Col 1: Brand + Description + Social */}
          <div>
            <div className="inline-flex items-center gap-2.5 font-display text-xl font-bold text-white tracking-tight">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_13.52.54_f1aa17ee.jpeg"
                alt="SEN AGRICOLE"
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-[#79A85A]"
              />
              <span>SEN AGRICOLE</span>
            </div>
            <p className="mt-3 text-sm text-white/80 leading-relaxed">
              La marketplace agricole sénégalaise qui relie directement producteurs locaux
              et acheteurs pour des fruits et légumes frais, locaux et accessibles.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook SEN AGRICOLE"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#79A85A] flex items-center justify-center text-white transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.5-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1V11H7.5v3h2.8v8h3.2z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram SEN AGRICOLE"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#79A85A] flex items-center justify-center text-white transition-colors"
              >
                <svg className="w-4 h-4 stroke-current fill-none" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
                </svg>
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok SEN AGRICOLE"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#79A85A] flex items-center justify-center text-white transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.6 5.8A4.8 4.8 0 0 1 15 2h-3.2v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .6 0 .9.1V8.6a6 6 0 0 0-.9-.1 5.9 5.9 0 1 0 5.9 5.9V8.5a8.1 8.1 0 0 0 4.9 1.6V6.9a4.8 4.8 0 0 1-3.4-1.1z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Col 2: Liens rapides */}
          <div>
            <p className="text-sm font-semibold text-[#E7A94B] mb-4">Liens rapides</p>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('accueil')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Accueil
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('produits')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Nos produits
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('agriculteurs')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Producteurs & Zones
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('apropos')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  À propos
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Catégories & Espaces */}
          <div>
            <p className="text-sm font-semibold text-[#E7A94B] mb-4">Catégories & Espaces</p>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onFilterCategory('Fruits')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Fruits du Sénégal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onFilterCategory('Légumes')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Légumes frais
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onFilterCategory('Produits frais')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Produits agricoles & paniers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('vendeur')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Espace Vendeur
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Administration
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & WhatsApp */}
          <div>
            <p className="text-sm font-semibold text-[#E7A94B] mb-4">Contact direct</p>
            <div className="space-y-2.5 text-sm text-white/85">
              <p>Dakar, Keur Massar, Sénégal</p>
              <p className="font-mono tabular-nums">Tél : 78 485 73 24</p>
              <p className="break-all">seyeboubacar221ss@gmail.com</p>
              <a
                href="https://wa.me/221784857324?text=Bonjour%20SEN%20AGRICOLE%2C%20je%20souhaite%20des%20informations."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 px-3.5 py-2 rounded-lg bg-[#79A85A] text-white text-xs font-semibold hover:bg-[#69954c] transition-colors"
              >
                Écrire sur WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/75">
          <p>© {new Date().getFullYear()} SEN AGRICOLE. Tous droits réservés.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Conditions d’utilisation
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Politique de confidentialité
            </button>
          </div>
        </div>
      </div>

      {/* Legal Modal */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#174C35]/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white text-[#174C35] rounded-2xl max-w-lg w-full p-6 border border-[#174C35]/15 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#174C35]/10">
              <h3 className="font-display text-xl font-semibold text-[#174C35]">
                {legalModal === 'terms'
                  ? 'Conditions d’utilisation'
                  : 'Politique de confidentialité'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-[#2C4A3B] hover:bg-[#F5F2E8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 text-sm text-[#2C4A3B] space-y-3 leading-relaxed">
              {legalModal === 'terms' ? (
                <>
                  <p>
                    SEN AGRICOLE est une plateforme de mise en relation directe entre
                    producteurs agricoles et acheteurs au Sénégal.
                  </p>
                  <p>
                    Les paiements mobiles (Wave, Orange Money, Free Money) et par carte
                    bancaire présentés sur cette version sont en mode démonstration et
                    n’effectuent aucun prélèvement réel.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Vos données personnelles (nom, téléphone, adresse de livraison à Dakar ou
                    en région) sont utilisées uniquement pour la gestion de votre compte et le
                    traitement de vos commandes agricoles.
                  </p>
                  <p>
                    Pour toute demande concernant vos données, contactez-nous à
                    seyeboubacar221ss@gmail.com ou au 78 485 73 24.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
