import {FormEvent, useState} from 'react';
import {CheckCircle2, Mail, MapPin, MessageCircle, Phone} from 'lucide-react';

export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({fullName, email, phone, subject, message}),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Une erreur est survenue lors de l’envoi.');
      } else {
        setSent(true);
        setFullName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setError('Impossible de joindre le serveur SEN AGRICOLE.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-[#174C35]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#79A85A] tracking-wide mb-2">
            Service client & Producteurs · Dakar, Keur Massar
          </p>
          <h1
            className="font-display text-3xl sm:text-4xl font-semibold text-[#174C35]"
            style={{textWrap: 'balance'}}
          >
            Contactez <em className="italic text-[#79A85A]">SEN AGRICOLE</em>
          </h1>
          <p className="mt-3 text-[#2C4A3B] leading-relaxed">
            Une question sur un produit, une livraison à Dakar ou Keur Massar, ou une
            inscription comme vendeur ? Écrivez-nous ou discutez directement sur WhatsApp.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Brand showcase + Coordinates */}
          <div className="lg:col-span-5 space-y-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#174C35]/10 bg-[#F5F2E8]">
              <img
                src="/assets/aistudio/image_4659b1c5.png"
                alt="SEN AGRICOLE — Du champ à votre panier, simplement · Keur Massar"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 rounded-2xl bg-[#F5F2E8] border border-[#174C35]/10 space-y-5">
              <h2 className="text-lg font-semibold text-[#174C35]">
                Coordonnées officielles
              </h2>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#174C35] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-[#174C35]">
                    Téléphone / WhatsApp
                  </p>
                  <p className="text-sm text-[#2C4A3B] font-mono tabular-nums">
                    78 485 73 24
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#174C35] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-[#174C35]">Email</p>
                  <p className="text-sm text-[#2C4A3B] break-all">
                    seyeboubacar221ss@gmail.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#174C35] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-[#174C35]">Adresse</p>
                  <p className="text-sm text-[#2C4A3B]">Dakar, Keur Massar, Sénégal.</p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#174C35]/10">
                <a
                  href="https://wa.me/221784857324?text=Bonjour%20SEN%20AGRICOLE%2C%20j%27ai%20une%20question."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#79A85A] text-white text-sm font-semibold hover:bg-[#69954c] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Contacter sur WhatsApp (78 485 73 24)</span>
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-2xl border border-[#174C35]/12 bg-white shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)]">
              {sent ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="w-12 h-12 text-[#79A85A] mx-auto mb-3" />
                  <h2 className="font-display text-2xl font-semibold text-[#174C35]">
                    Message envoyé avec succès
                  </h2>
                  <p className="mt-2 text-sm text-[#2C4A3B] max-w-md mx-auto">
                    Merci pour votre message. L’équipe SEN AGRICOLE vous répondra très
                    rapidement par e-mail ou téléphone.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-6 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] transition-colors cursor-pointer"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-[#174C35] mb-1.5"
                      >
                        Nom
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ex. Aminata Diallo"
                        className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-[#174C35] mb-1.5"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="aminata@exemple.sn"
                        className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-medium text-[#174C35] mb-1.5"
                      >
                        Téléphone
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="77 000 00 00"
                        className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-sm font-medium text-[#174C35] mb-1.5"
                      >
                        Sujet
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Commande, partenariat vendeur..."
                        className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-[#174C35] mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Écrivez votre message ici..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting ? 'Envoi en cours...' : 'Envoyer'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
