import {FormEvent, useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  CheckCircle2,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CartItem,
  DeliveryMode,
  Order,
  PaymentMethod,
  User,
} from '../types';
import {formatCfa} from '../utils/format';
import {ProductVisual} from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  user: User | null;
  token: string | null;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onOrderSuccess: () => void;
  onGoToProducts: () => void;
}

const FREE_DELIVERY_THRESHOLD = 25000;

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  label: string;
  tag: string;
}[] = [
  {id: 'Wave', label: 'Wave', tag: 'Mode démonstration'},
  {id: 'Orange Money', label: 'Orange Money', tag: 'Mode démonstration'},
  {id: 'Free Money', label: 'Free Money', tag: 'Mode démonstration'},
  {id: 'Paiement à la livraison', label: 'Paiement à la livraison', tag: 'Espèces'},
  {id: 'Carte bancaire', label: 'Carte bancaire', tag: 'Mode démonstration'},
];

export function CartDrawer({
  isOpen,
  onClose,
  items,
  user,
  token,
  onUpdateQty,
  onRemoveItem,
  onOrderSuccess,
  onGoToProducts,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [customerLocation, setCustomerLocation] = useState(
    user?.location || 'Keur Massar'
  );
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>(
    'Livraison à domicile'
  );
  const [comment, setComment] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    'Paiement à la livraison'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.fullName || '');
      setCustomerPhone((prev) => prev || user.phone || '');
      setCustomerLocation((prev) => prev || user.location || 'Keur Massar');
      setDeliveryAddress((prev) => prev || user.address || '');
    }
  }, [user]);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.priceCfa * item.quantity,
    0
  );
  const deliveryFee =
    subtotal === 0 ||
    deliveryMode === 'Retrait point relais Keur Massar' ||
    subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : 1500;
  const total = subtotal + deliveryFee;

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const headers: Record<string, string> = {'Content-Type': 'application/json'};
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customerName: customerName || user?.fullName || '',
          customerPhone,
          customerLocation,
          deliveryAddress,
          deliveryMode,
          comment,
          paymentMethod,
          items: items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Impossible de valider la commande.');
      } else {
        setConfirmedOrder(data.order);
        setComment('');
        onOrderSuccess();
      }
    } catch {
      setError('Erreur réseau lors de la validation de votre commande.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Panier d'achat SEN AGRICOLE"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.2}}
          className="fixed inset-0 z-50 flex justify-end bg-[#174C35]/40 backdrop-blur-xs"
        >
          <motion.div
            initial={{x: '100%'}}
            animate={{x: 0}}
            exit={{x: '100%'}}
            transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
            className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#174C35]/12 shadow-2xl"
          >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#174C35]/10 bg-[#F5F2E8]/45 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#174C35]" />
            <h2 className="font-display text-lg font-semibold text-[#174C35]">
              Panier d’achat
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fermer le panier"
            className="p-2 rounded-xl text-[#2C4A3B] hover:bg-[#F5F2E8] hover:text-[#174C35] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedOrder ? (
            <div className="py-6 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#79A85A] mx-auto" />
              <h3 className="font-display text-2xl font-semibold text-[#174C35]">
                Commande enregistrée
              </h3>
              <p className="text-sm text-[#2C4A3B]">
                Référence{' '}
                <span className="font-mono font-semibold text-[#174C35]">
                  {confirmedOrder.reference}
                </span>{' '}
                transmise aux producteurs concernés.
              </p>

              <div className="text-left p-4 rounded-2xl bg-[#F5F2E8] border border-[#174C35]/12 space-y-2 text-sm">
                <p className="font-semibold text-[#174C35]">Récapitulatif</p>
                {confirmedOrder.items.map((item) => (
                  <div key={item.productId} className="flex justify-between text-[#2C4A3B]">
                    <span>
                      {item.quantity}× {item.productName}
                    </span>
                    <span className="font-mono tabular-nums text-[#174C35]">
                      {formatCfa(item.lineTotalCfa)}
                    </span>
                  </div>
                ))}
                <div className="pt-2 border-t border-[#174C35]/12 text-xs text-[#2C4A3B] space-y-1">
                  <p>Mode : {confirmedOrder.deliveryMode}</p>
                  <p>
                    Paiement : {confirmedOrder.paymentMethod} ({confirmedOrder.paymentStatus})
                  </p>
                </div>
                <div className="pt-2 border-t border-[#174C35]/12 flex justify-between font-semibold text-[#174C35]">
                  <span>Total</span>
                  <span className="font-mono tabular-nums text-[#174C35]">
                    {formatCfa(confirmedOrder.totalCfa)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-full px-5 py-3 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
              >
                Continuer mes achats
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#F5F2E8] border border-[#174C35]/10 flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-7 h-7 text-[#79A85A]" />
              </div>
              <p className="font-display text-lg font-semibold text-[#174C35]">
                Votre panier est vide
              </p>
              <p className="mt-1.5 text-sm text-[#2C4A3B]/80">
                Ajoutez des fruits et légumes frais pour passer commande.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onGoToProducts();
                }}
                className="mt-5 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
              >
                Découvrir nos produits
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Cart Items */}
              <ul className="divide-y divide-[#174C35]/10">
                {items.map(({product, quantity}) => (
                  <li key={product.id} className="py-4 flex gap-3.5">
                    <div className="w-20 h-16 rounded-xl overflow-hidden border border-[#174C35]/12 shrink-0">
                      <ProductVisual
                        imageUrl={product.imageUrl}
                        name={product.name}
                        category={product.category}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-[#174C35] truncate">
                          {product.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Retirer ${product.name}`}
                          className="text-[#2C4A3B]/60 hover:text-red-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#2C4A3B]/75">{product.unit}</p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#174C35]/15 rounded-lg bg-[#F5F2E8]/40">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, quantity - 1)}
                            aria-label="Diminuer"
                            className="p-1.5 text-[#174C35] hover:bg-[#F5F2E8] rounded-l-lg cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums font-semibold text-[#174C35]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(product.id, Math.min(product.stock, quantity + 1))
                            }
                            aria-label="Augmenter"
                            className="p-1.5 text-[#174C35] hover:bg-[#F5F2E8] rounded-r-lg cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-mono tabular-nums text-sm font-bold text-[#174C35]">
                          {formatCfa(product.priceCfa * quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Totals */}
              <div className="p-4 rounded-2xl bg-[#F5F2E8]/70 border border-[#174C35]/10 space-y-2 text-sm">
                <div className="flex justify-between text-[#2C4A3B]">
                  <span>Sous-total</span>
                  <span className="font-mono tabular-nums">{formatCfa(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#2C4A3B]">
                  <span>Livraison ({deliveryMode === 'Retrait point relais Keur Massar' ? 'Retrait' : customerLocation})</span>
                  <span className="font-mono tabular-nums">
                    {deliveryFee === 0 ? 'Gratuite' : formatCfa(deliveryFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#174C35]/12 flex justify-between text-base font-semibold text-[#174C35]">
                  <span>Total</span>
                  <span className="font-mono tabular-nums font-bold text-[#174C35]">
                    {formatCfa(total)}
                  </span>
                </div>
              </div>

              {/* Checkout Form */}
              <form
                onSubmit={handleCheckout}
                className="pt-4 border-t border-[#174C35]/10 space-y-3.5"
              >
                <p className="text-sm font-semibold text-[#174C35]">
                  Informations de commande
                </p>

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nom et prénom"
                  aria-label="Nom et prénom"
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                />

                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Numéro de téléphone (ex. 78 485 73 24)"
                  aria-label="Numéro de téléphone"
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={customerLocation}
                    onChange={(e) => setCustomerLocation(e.target.value)}
                    aria-label="Localisation"
                    className="px-3 py-2 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-xs font-medium text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
                  >
                    <option value="Keur Massar">Keur Massar</option>
                    <option value="Dakar">Dakar</option>
                    <option value="Pikine / Guédiawaye">Pikine / Guédiawaye</option>
                    <option value="Rufisque">Rufisque</option>
                    <option value="Thiès">Thiès</option>
                  </select>

                  <select
                    value={deliveryMode}
                    onChange={(e) =>
                      setDeliveryMode(e.target.value as DeliveryMode)
                    }
                    aria-label="Mode de livraison ou retrait"
                    className="px-3 py-2 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-xs font-medium text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
                  >
                    <option value="Livraison à domicile">Livraison à domicile</option>
                    <option value="Retrait point relais Keur Massar">
                      Retrait Keur Massar
                    </option>
                  </select>
                </div>

                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Adresse complète de livraison ou point de repère"
                  aria-label="Adresse de livraison"
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                />

                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Commentaire sur la commande (heure souhaitée, précision...)"
                  aria-label="Commentaire sur la commande"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                />

                {/* Payment Method Selection */}
                <div className="pt-2 space-y-2">
                  <p className="text-xs font-semibold text-[#174C35]">
                    Mode de paiement (Sénégal)
                  </p>
                  <div className="space-y-1.5">
                    {PAYMENT_OPTIONS.map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                          paymentMethod === opt.id
                            ? 'border-[#174C35] bg-[#F5F2E8] text-[#174C35] font-semibold'
                            : 'border-[#174C35]/15 text-[#2C4A3B] hover:bg-[#F5F2E8]/40'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={opt.id}
                            checked={paymentMethod === opt.id}
                            onChange={() => setPaymentMethod(opt.id)}
                            className="accent-[#174C35]"
                          />
                          <span>{opt.label}</span>
                        </span>
                        <span className="text-[11px] font-normal text-[#2C4A3B]/75">
                          {opt.tag}
                        </span>
                      </label>
                    ))}
                  </div>

                  {paymentMethod !== 'Paiement à la livraison' && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-[#E7A94B]/18 border border-[#E7A94B]/45 text-[11px] text-[#174C35]">
                      <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#174C35]" />
                      <span>
                        Interface en mode démonstration : aucune transaction réelle
                        n’est débitée pour {paymentMethod}. Architecture prête pour
                        l’intégration des API officielles.
                      </span>
                    </div>
                  )}
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full px-5 py-3 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Validation en cours...'
                    : `Valider la commande · ${formatCfa(total)}`}
                </button>
              </form>
            </div>
          )}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
