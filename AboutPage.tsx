import {motion} from 'motion/react';
import {
  Award,
  Handshake,
  Lightbulb,
  MapPin,
  ShieldCheck,
  Sprout,
  Truck,
} from 'lucide-react';
import {PageId} from '../types';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

export function AboutPage({onNavigate}: AboutPageProps) {
  const values = [
    {
      icon: Award,
      title: 'Qualité',
      text: 'Des fruits et légumes cueillis à maturité et triés selon des standards rigoureux.',
    },
    {
      icon: ShieldCheck,
      title: 'Transparence',
      text: 'Prix clairs en FCFA, provenance régionale affichée et contact direct avec le producteur.',
    },
    {
      icon: MapPin,
      title: 'Proximité',
      text: 'Ancrage fort à Dakar et Keur Massar avec des relais locaux dans chaque bassin agricole.',
    },
    {
      icon: Lightbulb,
      title: 'Innovation',
      text: 'Outils numériques simples pour permettre aux agriculteurs de gérer leurs stocks et ventes.',
    },
    {
      icon: Handshake,
      title: 'Soutien aux producteurs locaux',
      text: 'Une rémunération plus juste grâce à la réduction des intermédiaires commerciaux.',
    },
  ];

  const reasons = [
    {
      icon: Sprout,
      title: 'Connexion directe producteur-acheteur',
      text: 'Les agriculteurs publient directement leurs récoltes et les clients commandent en quelques clics depuis leur téléphone.',
    },
    {
      icon: Truck,
      title: 'Logistique adaptée au Sénégal',
      text: 'Livraison rapide sur Dakar et Keur Massar ou retrait au point relais pour réduire le coût de transport.',
    },
    {
      icon: ShieldCheck,
      title: 'Paiements locaux flexibles',
      text: 'Paiement à la livraison et interfaces prévues pour Wave, Orange Money, Free Money et carte bancaire.',
    },
  ];

  return (
    <div className="bg-white text-[#174C35]">
      <section className="bg-gradient-to-b from-[#F5F2E8] to-white border-b border-[#174C35]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#79A85A] tracking-wide mb-3">
                À propos de SEN AGRICOLE
              </p>
              <h1
                className="font-display text-3xl sm:text-4xl font-semibold text-[#174C35] leading-tight"
                style={{textWrap: 'balance'}}
              >
                La marketplace digitale au service des{' '}
                <em className="italic text-[#79A85A]">agriculteurs</em> et familles du Sénégal.
              </h1>

              <div className="mt-6 space-y-4">
                <div className="p-5 rounded-2xl bg-white border border-[#174C35]/10">
                  <h2 className="text-sm font-semibold text-[#174C35]">Notre Mission</h2>
                  <p className="mt-1.5 text-sm text-[#2C4A3B] leading-relaxed">
                    Faciliter l’accès aux produits agricoles frais et créer une connexion
                    directe entre producteurs et acheteurs.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-[#174C35]/10">
                  <h2 className="text-sm font-semibold text-[#174C35]">Notre Vision</h2>
                  <p className="mt-1.5 text-sm text-[#2C4A3B] leading-relaxed">
                    Construire une plateforme agricole digitale de référence au Sénégal
                    permettant de moderniser la vente et la distribution des produits
                    agricoles.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('produits')}
                  className="px-6 py-3 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
                >
                  Découvrir nos produits
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('agriculteurs')}
                  className="px-5 py-3 min-h-[44px] rounded-xl border border-[#174C35]/20 bg-white text-[#174C35] text-sm font-semibold hover:bg-[#F5F2E8] transition-colors cursor-pointer"
                >
                  Voir nos producteurs
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="w-full h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#174C35]/10 bg-[#F5F2E8]">
                <img
                  src="/src/assets/images/about_coop_ferme_1795871478612.jpg"
                  alt="Exploitation agricole moderne au Sénégal partenaire de SEN AGRICOLE"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Core Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174C35] mb-8">
          Nos 5 valeurs <em className="italic text-[#79A85A]">fondamentales</em>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {values.map((val, idx) => {
            const Icon = val.icon;
            return (
              <motion.div
                key={val.title}
                initial={{opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.15}}
                transition={{duration: 0.28, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1]}}
                className="p-5 rounded-2xl border border-[#174C35]/10 bg-white hover:-translate-y-0.5 transition-transform duration-200"
              >
                <Icon className="w-5 h-5 text-[#79A85A] mb-3" />
                <h3 className="text-base font-semibold text-[#174C35]">{val.title}</h3>
                <p className="mt-2 text-xs text-[#2C4A3B] leading-relaxed">{val.text}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Pourquoi choisir SEN AGRICOLE ? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#174C35]/10">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174C35] mb-3">
          Pourquoi choisir SEN AGRICOLE ?
        </h2>
        <p className="text-[#2C4A3B] text-sm sm:text-base mb-8 max-w-2xl">
          Une plateforme conçue pour être accessible à tous, du producteur rural au client
          urbain à Dakar et Keur Massar.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {reasons.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.15}}
                transition={{duration: 0.28, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1]}}
                className="p-6 rounded-2xl bg-[#F5F2E8] border border-[#174C35]/10 hover:-translate-y-0.5 transition-transform duration-200"
              >
                <div className="w-10 h-10 rounded-xl bg-[#174C35] text-[#E7A94B] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold text-[#174C35]">{item.title}</h3>
                <p className="mt-2.5 text-sm text-[#2C4A3B] leading-relaxed">
                  {item.text}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
