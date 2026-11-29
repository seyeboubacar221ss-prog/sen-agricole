import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, MapPin, Sprout, Truck} from 'lucide-react';
import {PageId, Product} from '../types';

interface FarmersLocationPageProps {
  products: Product[];
  onFilterByLocation: (region: string) => void;
  onNavigate: (page: PageId) => void;
}

interface ZoneInfo {
  id: string;
  name: string;
  filterKey: string;
  type: 'Hub & Livraison' | 'Production & Livraison' | 'Bassin de production';
  deliveryNote: string;
  producers: string[];
  x: number;
  y: number;
}

const ZONES: ZoneInfo[] = [
  {
    id: 'keur-massar',
    name: 'Keur Massar (Siège & Point Relais)',
    filterKey: 'Keur Massar',
    type: 'Hub & Livraison',
    deliveryNote: 'Retrait gratuit sur place · Livraison locale le jour même (1 500 FCFA, offerte dès 25 000 FCFA).',
    producers: ['Ferme Diop & Fils (Démo)', 'Maraîchers de Yeumbeul / Malika'],
    x: 118,
    y: 162,
  },
  {
    id: 'dakar',
    name: 'Dakar & Rufisque',
    filterKey: 'Dakar',
    type: 'Production & Livraison',
    deliveryNote: 'Livraison express sous 24h dans tous les quartiers (Plateau, Almadies, Parcelles, Pikine, Rufisque).',
    producers: ['Ferme Diop & Fils (Démo)', 'Jardins périurbains de Rufisque'],
    x: 82,
    y: 175,
  },
  {
    id: 'niayes',
    name: 'Zone des Niayes (Kayar – Mboro)',
    filterKey: 'Niayes',
    type: 'Production & Livraison',
    deliveryNote: 'Principal bassin maraîcher : oignons, pommes de terre, choux et carottes acheminés chaque matin.',
    producers: ['Coopérative Potou (Démo)'],
    x: 142,
    y: 122,
  },
  {
    id: 'thies',
    name: 'Thiès & Sangalkam',
    filterKey: 'Thiès',
    type: 'Production & Livraison',
    deliveryNote: 'Livraison vers Thiès et axe Keur Massar sous 24 à 48h.',
    producers: ['Exploitation Ndiaye Thiès (Démo)'],
    x: 170,
    y: 165,
  },
  {
    id: 'louga',
    name: 'Louga & Vallée',
    filterKey: 'Louga',
    type: 'Bassin de production',
    deliveryNote: 'Approvisionnement hebdomadaire en pastèques de Louga et cultures de plein champ.',
    producers: ['GIE Terroir Ndiambour (Démo)'],
    x: 205,
    y: 92,
  },
  {
    id: 'saloum',
    name: 'Sine-Saloum (Kaolack · Sokone)',
    filterKey: 'Saloum',
    type: 'Bassin de production',
    deliveryNote: 'Livraison groupée de fruits (oranges) et productions oléagineuses vers Dakar.',
    producers: ['Jardins de Sokone (Démo)'],
    x: 225,
    y: 228,
  },
  {
    id: 'casamance',
    name: 'Casamance (Ziguinchor)',
    filterKey: 'Casamance',
    type: 'Bassin de production',
    deliveryNote: 'Vergers du Sud : mangues Kent et bananes douces acheminées en caisses ventilées.',
    producers: ['Vergers du Sud Ziguinchor (Démo)'],
    x: 215,
    y: 325,
  },
];

export function FarmersLocationPage({
  products,
  onFilterByLocation,
  onNavigate,
}: FarmersLocationPageProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<string>('keur-massar');
  const activeZone = ZONES.find((z) => z.id === selectedZoneId) || ZONES[0];

  const zoneProductsCount = products.filter((p) =>
    p.region.toLowerCase().includes(activeZone.filterKey.toLowerCase())
  ).length;

  return (
    <div className="bg-white text-[#174C35]">
      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#79A85A] tracking-wide mb-2">
              Localisation & Réseau agricole
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#174C35]">
              Nos producteurs et <em className="italic text-[#79A85A]">où nous trouver</em>
            </h1>
            <p className="mt-3 text-[#2C4A3B]">
              Basée à Dakar, Keur Massar, la plateforme SEN AGRICOLE relie les zones de
              production sénégalaises aux zones de livraison urbaines. Cliquez sur un point
              de la carte pour consulter les producteurs et produits disponibles.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('vendeur')}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer self-start lg:self-auto whitespace-nowrap"
          >
            <Sprout className="w-4 h-4 text-[#E7A94B]" />
            <span>Devenir vendeur partenaire</span>
          </button>
        </div>
      </section>

      {/* Interactive Map + Selected Zone Panel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Map Canvas */}
          <div className="lg:col-span-7 p-6 rounded-2xl border border-[#174C35]/12 bg-[#F5F2E8] flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-semibold text-[#174C35]">
                Carte interactive du Sénégal & Axe Dakar – Keur Massar
              </h2>
              <span className="text-xs text-[#2C4A3B]/80">
                Cliquez sur une zone pour filtrer
              </span>
            </div>

            <div className="relative w-full bg-white rounded-xl border border-[#174C35]/12 p-4 overflow-hidden">
              <svg
                viewBox="0 0 500 380"
                className="w-full h-auto max-h-[420px]"
                role="img"
                aria-label="Carte interactive des zones de production et de livraison SEN AGRICOLE au Sénégal"
              >
                {/* Stylized Senegal Territory Silhouette */}
                <path
                  d="M72 175 L90 148 L135 110 L185 70 L255 48 L335 60 L410 115 L445 190 L440 270 L390 315 L310 315 L255 340 L180 340 L175 305 L205 265 L175 235 L145 205 L95 195 Z"
                  fill="#F5F2E8"
                  stroke="#79A85A"
                  strokeWidth="2.5"
                />
                {/* Senegal River & Casamance River gentle lines */}
                <path
                  d="M170 82 Q265 55 385 100"
                  fill="none"
                  stroke="#79A85A"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <path
                  d="M185 322 Q245 315 295 325"
                  fill="none"
                  stroke="#79A85A"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                {/* Delivery connection arcs toward Keur Massar */}
                {ZONES.filter((z) => z.id !== 'keur-massar').map((z) => (
                  <line
                    key={`line-${z.id}`}
                    x1={z.x}
                    y1={z.y}
                    x2={118}
                    y2={162}
                    stroke={selectedZoneId === z.id ? '#E7A94B' : '#79A85A'}
                    strokeOpacity={selectedZoneId === z.id ? 1 : 0.4}
                    strokeWidth={selectedZoneId === z.id ? 2.4 : 1.2}
                    strokeDasharray="4 3"
                  />
                ))}

                {/* Interactive Zone Pins */}
                {ZONES.map((zone) => {
                  const isActive = zone.id === selectedZoneId;
                  return (
                    <g
                      key={zone.id}
                      onClick={() => setSelectedZoneId(zone.id)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={zone.x}
                        cy={zone.y}
                        r={isActive ? 14 : 10}
                        fill={isActive ? '#174C35' : '#FFFFFF'}
                        stroke={isActive ? '#E7A94B' : '#174C35'}
                        strokeWidth={isActive ? 3 : 2}
                      />
                      <circle
                        cx={zone.x}
                        cy={zone.y}
                        r={4}
                        fill={isActive ? '#E7A94B' : '#174C35'}
                      />
                      <text
                        x={zone.x + 16}
                        y={zone.y + 4}
                        className="text-[11px] font-semibold fill-[#174C35] select-none"
                      >
                        {zone.filterKey}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Quick Zone Selector Buttons */}
            <div className="mt-4 flex flex-wrap gap-2">
              {ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZoneId(z.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    selectedZoneId === z.id
                      ? 'bg-[#174C35] text-white'
                      : 'bg-white border border-[#174C35]/15 text-[#174C35] hover:border-[#79A85A]'
                  }`}
                >
                  {z.filterKey}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Zone Details + Delivery Info */}
          <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 rounded-2xl border border-[#174C35]/12 bg-white shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeZone.id}
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -6}}
                transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
              >
                <p className="text-xs font-semibold text-[#79A85A]">{activeZone.type}</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#174C35]">
                  {activeZone.name}
                </h2>
                <p className="mt-3 text-sm text-[#2C4A3B] leading-relaxed">
                  {activeZone.deliveryNote}
                </p>

              <div className="mt-6 pt-5 border-t border-[#174C35]/10">
                <p className="text-xs font-semibold text-[#174C35] mb-2.5">
                  Producteurs actifs dans cette zone
                </p>
                <ul className="space-y-2">
                  {activeZone.producers.map((prod) => (
                    <li
                      key={prod}
                      className="flex items-center gap-2 text-sm text-[#2C4A3B]"
                    >
                      <MapPin className="w-4 h-4 text-[#79A85A] shrink-0" />
                      <span>{prod}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 p-4 rounded-xl bg-[#F5F2E8] border border-[#174C35]/10">
                <p className="text-xs text-[#2C4A3B]">
                  Produits actuellement disponibles pour cette localisation :
                </p>
                <p className="mt-1 font-mono tabular-nums text-xl font-bold text-[#174C35]">
                  {zoneProductsCount} produit(s)
                </p>
              </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => onFilterByLocation(activeZone.filterKey)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
              >
                <span>Voir les produits de {activeZone.filterKey}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Delivery Zones Summary */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#174C35]/10">
        <h2 className="font-display text-2xl font-semibold text-[#174C35] mb-6">
          Zones de livraison disponibles
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-[#F5F2E8]/70 border border-[#174C35]/10">
            <div className="w-10 h-10 rounded-xl bg-[#174C35] text-[#E7A94B] flex items-center justify-center mb-4">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#174C35]">
              Keur Massar & Banlieue
            </h3>
            <p className="mt-2 text-sm text-[#2C4A3B] leading-relaxed">
              Retrait gratuit à notre point central de Keur Massar ou livraison à domicile
              dans la journée (Pikine, Guédiawaye, Rufisque, Parcelles).
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-[#F5F2E8]/70 border border-[#174C35]/10">
            <div className="w-10 h-10 rounded-xl bg-[#174C35] text-[#E7A94B] flex items-center justify-center mb-4">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#174C35]">
              Dakar Centre & Ouest
            </h3>
            <p className="mt-2 text-sm text-[#2C4A3B] leading-relaxed">
              Livraison sous 24 heures au Plateau, Médina, Almadies, Mermoz, Sacré-Cœur
              et Ngor. Offerte dès 25 000 FCFA d’achat.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-[#F5F2E8]/70 border border-[#174C35]/10">
            <div className="w-10 h-10 rounded-xl bg-[#174C35] text-[#E7A94B] flex items-center justify-center mb-4">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#174C35]">
              Thiès & Régions partenaires
            </h3>
            <p className="mt-2 text-sm text-[#2C4A3B] leading-relaxed">
              Expédition coordonnée avec nos coopératives vers Thiès, Mbour et les grands
              axes sous 24 à 48 heures.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
