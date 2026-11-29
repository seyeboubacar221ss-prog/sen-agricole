import {FormEvent, useEffect, useState} from 'react';
import {ShoppingBag, Sprout} from 'lucide-react';
import {User, UserRole} from '../types';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
  onAuthSuccess: (token: string, user: User) => void;
}

export function AuthPage({initialMode = 'login', onAuthSuccess}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [fullName, setFullName] = useState('');
  const [farmName, setFarmName] = useState('');
  const [location, setLocation] = useState('Keur Massar');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body =
        mode === 'login'
          ? {email, password}
          : {
              fullName,
              email,
              phone,
              location,
              farmName: role === 'seller' ? farmName : undefined,
              role: role as UserRole,
              password,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Échec de l’authentification.');
      } else {
        onAuthSuccess(data.token, data.user);
        setPassword('');
      }
    } catch {
      setError('Erreur réseau lors de la connexion au serveur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-b from-[#F5F2E8]/60 via-white to-white min-h-[75vh]">
      <section className="max-w-lg mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="text-center mb-8">
          <p className="text-xs font-semibold text-[#79A85A] tracking-wide mb-2">
            Espaces Client & Agriculteur
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#174C35]">
            {mode === 'login' ? 'Connexion à SEN AGRICOLE' : 'Créer un compte'}
          </h1>
          <p className="mt-2 text-sm text-[#2C4A3B]">
            Accédez à votre tableau de bord acheteur ou publiez vos récoltes comme
            producteur vendeur.
          </p>
        </div>

        {/* Mode toggle */}
        <div
          role="tablist"
          className="grid grid-cols-2 p-1.5 bg-[#F5F2E8] rounded-xl border border-[#174C35]/12 mb-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-[#174C35] text-white shadow-xs'
                : 'text-[#2C4A3B] hover:text-[#174C35]'
            }`}
          >
            Connexion
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-[#174C35] text-white shadow-xs'
                : 'text-[#2C4A3B] hover:text-[#174C35]'
            }`}
          >
            Inscription
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 sm:p-8 rounded-2xl border border-[#174C35]/12 bg-white shadow-[0_10px_28px_-14px_rgba(23,76,53,0.14)] space-y-5"
        >
          {mode === 'register' && (
            <>
              <div>
                <p className="block text-sm font-semibold text-[#174C35] mb-2">
                  Type de compte
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('buyer')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      role === 'buyer'
                        ? 'border-[#174C35] bg-[#F5F2E8] text-[#174C35]'
                        : 'border-[#174C35]/15 text-[#2C4A3B] hover:border-[#79A85A]'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 text-[#79A85A] mb-1.5" />
                    <p className="text-xs font-semibold text-[#174C35]">Client / Acheteur</p>
                    <p className="text-[11px] text-[#2C4A3B]/75 mt-0.5">
                      Commander des récoltes
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('seller')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      role === 'seller'
                        ? 'border-[#174C35] bg-[#F5F2E8] text-[#174C35]'
                        : 'border-[#174C35]/15 text-[#2C4A3B] hover:border-[#79A85A]'
                    }`}
                  >
                    <Sprout className="w-4 h-4 text-[#79A85A] mb-1.5" />
                    <p className="text-xs font-semibold text-[#174C35]">Agriculteur / Vendeur</p>
                    <p className="text-[11px] text-[#2C4A3B]/75 mt-0.5">
                      Publier et vendre
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block text-sm font-medium text-[#174C35] mb-1.5"
                >
                  Nom complet
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Moussa Ndiaye"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                />
              </div>

              {role === 'seller' && (
                <div>
                  <label
                    htmlFor="auth-farm"
                    className="block text-sm font-medium text-[#174C35] mb-1.5"
                  >
                    Nom de votre exploitation ou ferme
                  </label>
                  <input
                    id="auth-farm"
                    type="text"
                    required
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    placeholder="Ex. Ferme Terroir Keur Massar"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="auth-phone"
                    className="block text-sm font-medium text-[#174C35] mb-1.5"
                  >
                    Téléphone
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="77 123 45 67"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="auth-location"
                    className="block text-sm font-medium text-[#174C35] mb-1.5"
                  >
                    Localisation
                  </label>
                  <select
                    id="auth-location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] focus:bg-white focus:outline-none focus:border-[#174C35]"
                  >
                    <option value="Keur Massar">Keur Massar</option>
                    <option value="Dakar">Dakar</option>
                    <option value="Zone des Niayes">Zone des Niayes</option>
                    <option value="Thiès">Thiès</option>
                    <option value="Louga">Louga</option>
                    <option value="Saloum">Saloum</option>
                    <option value="Casamance">Casamance</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-[#174C35] mb-1.5"
            >
              Adresse e-mail
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.sn"
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium text-[#174C35] mb-1.5"
            >
              Mot de passe
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 caractères"
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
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
            disabled={loading}
            className="w-full px-6 py-3 min-h-[44px] rounded-xl bg-[#174C35] text-white text-sm font-semibold hover:bg-[#113A28] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading
              ? 'Traitement...'
              : mode === 'login'
                ? 'Se connecter'
                : role === 'seller'
                  ? 'Créer mon compte vendeur'
                  : 'Créer mon compte client'}
          </button>
        </form>
      </section>
    </div>
  );
}
