import express from 'express';
import type {NextFunction, Request, Response} from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import {GoogleGenAI} from '@google/genai';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'marketplace-db.json');

// Session signing secret: reads process.env.SESSION_SECRET or generates an ephemeral in-memory 256-bit key
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const rawGeminiKey = (process.env.GEMINI_API_KEY || '').trim();
const isGeminiConfigured =
  rawGeminiKey.length > 10 && rawGeminiKey !== 'MY_GEMINI_API_KEY';

const aiClient = isGeminiConfigured
  ? new GoogleGenAI({
      apiKey: rawGeminiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

type UserRole = 'buyer' | 'seller' | 'admin';
type ProductCategory = 'Fruits' | 'Légumes' | 'Produits frais' | 'Produits de saison';
type OrderStatus = 'En attente' | 'En préparation' | 'Expédiée' | 'Livrée';
type PaymentMethod =
  | 'Wave'
  | 'Orange Money'
  | 'Free Money'
  | 'Paiement à la livraison'
  | 'Carte bancaire';

interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  address?: string;
  farmName?: string;
  role: UserRole;
  favorites: string[];
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

interface StoredProduct {
  id: string;
  name: string;
  category: ProductCategory;
  region: string;
  producerId: string;
  producerName: string;
  unit: string;
  priceCfa: number;
  stock: number;
  description: string;
  imageUrl: string;
  featured: boolean;
  isDemo: boolean;
  harvestSeason: string;
}

interface StoredOrderItem {
  productId: string;
  productName: string;
  sellerId: string;
  producerName: string;
  unit: string;
  unitPriceCfa: number;
  quantity: number;
  lineTotalCfa: number;
}

interface StoredOrder {
  id: string;
  reference: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  customerLocation: string;
  deliveryAddress: string;
  deliveryMode: 'Livraison à domicile' | 'Retrait point relais Keur Massar';
  comment: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Démonstration (non débité)' | 'À payer à la livraison';
  items: StoredOrderItem[];
  subtotalCfa: number;
  deliveryFeeCfa: number;
  totalCfa: number;
  status: OrderStatus;
  createdAt: string;
}

interface StoredMessage {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'Nouveau' | 'Lu';
  createdAt: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  products: StoredProduct[];
  orders: StoredOrder[];
  messages: StoredMessage[];
  orderSequence: number;
}

const INITIAL_PRODUCTS: StoredProduct[] = [
  {
    id: 'demo-tomate',
    name: 'Tomates Grappes Fraîches',
    category: 'Légumes',
    region: 'Keur Massar',
    producerId: 'demo-seller-1',
    producerName: 'Ferme Diop & Fils (Démo)',
    unit: 'Caisse de 5 kg',
    priceCfa: 3500,
    stock: 48,
    description:
      'Tomates rouges charnues récoltées à maturité dans les périmètres maraîchers de Keur Massar. Idéales pour sauces, salades et préparations quotidiennes.',
    imageUrl: '/src/assets/images/product_tomates_fraiches_1795872507977.jpg',
    featured: true,
    isDemo: true,
    harvestSeason: 'Récolte du jour',
  },
  {
    id: 'demo-oignon',
    name: 'Oignons Violets & Dorés',
    category: 'Légumes',
    region: 'Zone des Niayes',
    producerId: 'demo-seller-2',
    producerName: 'Coopérative Potou (Démo)',
    unit: 'Sac de 5 kg',
    priceCfa: 2800,
    stock: 85,
    description:
      'Oignons fermes et parfumés cultivés dans les Niayes, triés à la main pour une conservation prolongée.',
    imageUrl: '/src/assets/images/product_oignons_violets_1795872508601.jpg',
    featured: true,
    isDemo: true,
    harvestSeason: 'Récolte 2026',
  },
  {
    id: 'demo-mangue',
    name: 'Mangues Kent de Casamance',
    category: 'Fruits',
    region: 'Casamance',
    producerId: 'demo-seller-3',
    producerName: 'Vergers du Sud Ziguinchor (Démo)',
    unit: 'Caisse de 5 kg',
    priceCfa: 5500,
    stock: 36,
    description:
      'Mangues Kent sans fibres, juteuses et sucrées, cueillies à la main en Casamance et acheminées en caisse ventilée.',
    imageUrl: '/src/assets/images/product_mangues_kent_1795871475451.jpg',
    featured: true,
    isDemo: true,
    harvestSeason: 'Produits de saison',
  },
  {
    id: 'demo-pomme-terre',
    name: 'Pommes de Terre des Niayes',
    category: 'Produits frais',
    region: 'Zone des Niayes',
    producerId: 'demo-seller-2',
    producerName: 'Coopérative Potou (Démo)',
    unit: 'Sac de 5 kg',
    priceCfa: 3200,
    stock: 64,
    description:
      'Pommes de terre dorées à chair ferme récoltées à Kayar et Mboro. Lavées, calibrées et prêtes pour toutes cuissons.',
    imageUrl: '/src/assets/images/product_pommes_terre_1795872509095.jpg',
    featured: true,
    isDemo: true,
    harvestSeason: 'Récolte 2026',
  },
  {
    id: 'demo-banane',
    name: 'Bananes Douces de Casamance',
    category: 'Fruits',
    region: 'Casamance',
    producerId: 'demo-seller-3',
    producerName: 'Vergers du Sud Ziguinchor (Démo)',
    unit: 'Régime de 3 kg',
    priceCfa: 2400,
    stock: 42,
    description:
      'Bananes sucrées et parfumées cultivées naturellement sur les rives fertiles de Casamance.',
    imageUrl: '/src/assets/images/product_bananes_casamance_1795872509595.jpg',
    featured: false,
    isDemo: true,
    harvestSeason: 'Disponible toute l’année',
  },
  {
    id: 'demo-pasteque',
    name: 'Pastèque Sucrée de Louga',
    category: 'Produits de saison',
    region: 'Louga',
    producerId: 'demo-seller-4',
    producerName: 'GIE Terroir Ndiambour (Démo)',
    unit: 'Pièce (6 à 8 kg)',
    priceCfa: 2500,
    stock: 30,
    description:
      'Pastèque rafraîchissante gorgée d’eau et de sucre naturel, cultivée sous le soleil de Louga.',
    imageUrl: '/src/assets/images/product_pasteque_papaye_1795872510093.jpg',
    featured: true,
    isDemo: true,
    harvestSeason: 'Pleine saison',
  },
  {
    id: 'demo-orange',
    name: 'Oranges Juteuses du Saloum',
    category: 'Fruits',
    region: 'Saloum',
    producerId: 'demo-seller-5',
    producerName: 'Jardins de Sokone (Démo)',
    unit: 'Filet de 4 kg',
    priceCfa: 3000,
    stock: 52,
    description:
      'Oranges douces riches en jus et en vitamine C, récoltées dans les vergers du Sine-Saloum.',
    imageUrl: '/src/assets/images/product_oranges_citrons_1795872509617.jpg',
    featured: false,
    isDemo: true,
    harvestSeason: 'Produits de saison',
  },
  {
    id: 'demo-legumes-frais',
    name: 'Panier Maraîcher Complet',
    category: 'Produits frais',
    region: 'Dakar',
    producerId: 'demo-seller-1',
    producerName: 'Ferme Diop & Fils (Démo)',
    unit: 'Panier de 6 kg',
    priceCfa: 4900,
    stock: 25,
    description:
      'Assortiment frais du matin : poivrons verts, gombo tendre, tomates, laitue croquante et herbes aromatiques.',
    imageUrl: '/src/assets/images/product_legumes_niayes_1795871478140.jpg',
    featured: true,
    isDemo: true,
    harvestSeason: 'Récolte du jour',
  },
  {
    id: 'demo-carotte',
    name: 'Carottes Croquantes de Sangalkam',
    category: 'Légumes',
    region: 'Keur Massar',
    producerId: 'demo-seller-1',
    producerName: 'Ferme Diop & Fils (Démo)',
    unit: 'Lot de 3 kg',
    priceCfa: 2100,
    stock: 55,
    description:
      'Carottes tendres et sucrées récoltées à Sangalkam et Keur Massar, idéales pour jus frais et plats mijotés.',
    imageUrl: '/assets/aistudio/image_9e7ca5a6.png',
    featured: true,
    isDemo: true,
    harvestSeason: 'Récolte du jour',
  },
  {
    id: 'demo-aubergine',
    name: 'Aubergines Douces de Rufisque',
    category: 'Légumes',
    region: 'Dakar',
    producerId: 'demo-seller-1',
    producerName: 'Ferme Diop & Fils (Démo)',
    unit: 'Caisse de 4 kg',
    priceCfa: 2600,
    stock: 38,
    description:
      'Aubergines brillantes à peau fine et chair tendre, cultivées en agriculture raisonnée aux portes de Dakar.',
    imageUrl: '/assets/aistudio/image_2a543682.png',
    featured: false,
    isDemo: true,
    harvestSeason: 'Récolte du jour',
  },
  {
    id: 'demo-citron',
    name: 'Citrons Verts Parfumés',
    category: 'Fruits',
    region: 'Thiès',
    producerId: 'demo-seller-6',
    producerName: 'Exploitation Ndiaye Thiès (Démo)',
    unit: 'Filet de 2 kg',
    priceCfa: 1800,
    stock: 90,
    description:
      'Citrons verts très juteux au zeste parfumé, parfaits pour assaisonner poissons, jus de gingembre et bissap.',
    imageUrl: '/assets/aistudio/image_5b030f64.png',
    featured: false,
    isDemo: true,
    harvestSeason: 'Disponible toute l’année',
  },
  {
    id: 'demo-papaye',
    name: 'Papayes Solo Dorées',
    category: 'Produits de saison',
    region: 'Keur Massar',
    producerId: 'demo-seller-1',
    producerName: 'Ferme Diop & Fils (Démo)',
    unit: 'Lot de 2 pièces',
    priceCfa: 2200,
    stock: 28,
    description:
      'Papayes Solo à chair orange fondante, récoltées à point dans nos vergers périurbains de Keur Massar.',
    imageUrl: 'svg:papaye',
    featured: false,
    isDemo: true,
    harvestSeason: 'Produits de saison',
  },
];

function ensureDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial: DatabaseSchema = {
      users: [],
      products: INITIAL_PRODUCTS,
      orders: [],
      messages: [],
      orderSequence: 1001,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      products:
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products
          : INITIAL_PRODUCTS,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      orderSequence:
        typeof parsed.orderSequence === 'number' ? parsed.orderSequence : 1001,
    };
  } catch {
    const fallback: DatabaseSchema = {
      users: [],
      products: INITIAL_PRODUCTS,
      orders: [],
      messages: [],
      orderSequence: 1001,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function saveDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  const tempPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tempPath, DB_PATH);
}

function hashPassword(password: string, salt?: string): {hash: string; salt: string} {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return {hash: derived, salt: actualSalt};
}

function verifyPassword(password: string, storedHash: string, storedSalt: string): boolean {
  const derived = crypto.scryptSync(password, storedSalt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  fullName: string;
  exp: number;
}

function signToken(payload: Omit<TokenPayload, 'exp'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8')) as TokenPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface AuthenticatedRequest extends Request {
  authUser?: TokenPayload;
}

function extractBearer(req: Request): TokenPayload | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  return verifyToken(token);
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const user = extractBearer(req);
  if (!user) {
    res.status(401).json({error: 'Connexion requise pour accéder à cette ressource.'});
    return;
  }
  req.authUser = user;
  next();
}

function requireSellerOrAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const user = extractBearer(req);
  if (!user || (user.role !== 'seller' && user.role !== 'admin')) {
    res.status(403).json({
      error: 'Accès réservé aux agriculteurs vendeurs ou à l’administrateur.',
    });
    return;
  }
  req.authUser = user;
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const user = extractBearer(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({error: 'Accès réservé à l’administrateur SEN AGRICOLE.'});
    return;
  }
  req.authUser = user;
  next();
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function validateSafeImageUrl(value: unknown, fallback: string): string {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('/src/assets/images/') ||
      trimmed.startsWith('/assets/aistudio/')) &&
    trimmed.length < 200
  ) {
    return trimmed;
  }
  if (/^svg:[a-z0-9_-]{2,30}$/.test(trimmed)) {
    return trimmed;
  }
  // Allow compressed uploaded product images (JPEG, PNG, WebP) up to ~650KB
  if (
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed) &&
    trimmed.length <= 750_000
  ) {
    return trimmed;
  }
  return fallback;
}

function safeUserResponse(user: StoredUser) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone || '',
    location: user.location || 'Dakar',
    address: user.address || '',
    farmName: user.farmName || '',
    role: user.role,
    favorites: Array.isArray(user.favorites) ? user.favorites : [],
    createdAt: user.createdAt,
  };
}

async function startServer() {
  ensureDb();
  const app = express();
  app.use(express.json({limit: '2mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({ok: true, service: 'SEN AGRICOLE'});
  });

  // Public product catalog with filters
  app.get('/api/products', (req, res) => {
    const db = ensureDb();
    const category = sanitizeText(req.query.category, 60);
    const region = sanitizeText(req.query.region, 60);
    const q = sanitizeText(req.query.q, 100).toLowerCase();

    let items = db.products;
    if (category && category !== 'Tous') {
      items = items.filter((p) => p.category === category);
    }
    if (region && region !== 'Toutes') {
      items = items.filter((p) => p.region.toLowerCase().includes(region.toLowerCase()));
    }
    if (q) {
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.region.toLowerCase().includes(q) ||
          p.producerName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    res.json({products: items});
  });

  // Registration (buyer or seller)
  app.post('/api/auth/register', (req, res) => {
    const fullName = sanitizeText(req.body?.fullName, 100);
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const phone = sanitizeText(req.body?.phone, 30);
    const location = sanitizeText(req.body?.location, 80) || 'Keur Massar';
    const farmName = sanitizeText(req.body?.farmName, 100);
    const roleRaw = sanitizeText(req.body?.role, 20);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const role: UserRole = roleRaw === 'seller' ? 'seller' : 'buyer';

    if (fullName.length < 2) {
      res.status(400).json({error: 'Veuillez saisir votre nom complet (minimum 2 caractères).'});
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({error: 'Veuillez saisir une adresse e-mail valide.'});
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({error: 'Le mot de passe doit contenir au moins 6 caractères.'});
      return;
    }

    const db = ensureDb();
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({error: 'Un compte existe déjà avec cette adresse e-mail.'});
      return;
    }

    const {hash, salt} = hashPassword(password);
    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      fullName,
      email,
      phone,
      location,
      address: '',
      farmName: role === 'seller' ? farmName || `Ferme ${fullName}` : '',
      role,
      favorites: [],
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    saveDb(db);

    const token = signToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
      fullName: newUser.fullName,
    });

    res.status(201).json({token, user: safeUserResponse(newUser)});
  });

  // Login
  app.post('/api/auth/login', (req, res) => {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({error: 'E-mail et mot de passe requis.'});
      return;
    }

    const db = ensureDb();
    const found = db.users.find((u) => u.email === email);
    if (!found || !verifyPassword(password, found.passwordHash, found.passwordSalt)) {
      res.status(401).json({error: 'Identifiants incorrects. Vérifiez votre e-mail ou mot de passe.'});
      return;
    }

    const token = signToken({
      userId: found.id,
      email: found.email,
      role: found.role,
      fullName: found.fullName,
    });

    res.json({token, user: safeUserResponse(found)});
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = ensureDb();
    if (req.authUser?.userId === 'env-admin') {
      res.json({
        user: {
          id: 'env-admin',
          fullName: 'Administrateur SEN AGRICOLE',
          email: req.authUser.email,
          role: 'admin',
          favorites: [],
          createdAt: new Date().toISOString(),
        },
      });
      return;
    }
    const found = db.users.find((u) => u.id === req.authUser?.userId);
    if (!found) {
      res.status(404).json({error: 'Compte introuvable.'});
      return;
    }
    res.json({user: safeUserResponse(found)});
  });

  // Update user profile (Buyer or Seller)
  app.put('/api/auth/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = ensureDb();
    const found = db.users.find((u) => u.id === req.authUser?.userId);
    if (!found) {
      res.status(404).json({error: 'Profil introuvable.'});
      return;
    }

    const fullName = sanitizeText(req.body?.fullName, 100);
    const phone = sanitizeText(req.body?.phone, 30);
    const location = sanitizeText(req.body?.location, 80);
    const address = sanitizeText(req.body?.address, 240);
    const farmName = sanitizeText(req.body?.farmName, 100);

    if (fullName.length >= 2) found.fullName = fullName;
    if (req.body?.phone !== undefined) found.phone = phone;
    if (req.body?.location !== undefined && location) found.location = location;
    if (req.body?.address !== undefined) found.address = address;
    if (found.role === 'seller' && req.body?.farmName !== undefined && farmName) {
      found.farmName = farmName;
    }

    saveDb(db);
    res.json({user: safeUserResponse(found)});
  });

  // Toggle favorite product
  app.put('/api/auth/favorites/:productId', requireAuth, (req: AuthenticatedRequest, res) => {
    const productId = sanitizeText(req.params.productId, 80);
    const db = ensureDb();
    const found = db.users.find((u) => u.id === req.authUser?.userId);
    if (!found) {
      res.status(404).json({error: 'Utilisateur introuvable.'});
      return;
    }
    if (!Array.isArray(found.favorites)) found.favorites = [];
    if (found.favorites.includes(productId)) {
      found.favorites = found.favorites.filter((id) => id !== productId);
    } else {
      found.favorites.push(productId);
    }
    saveDb(db);
    res.json({favorites: found.favorites, user: safeUserResponse(found)});
  });

  // Seller: create, edit, delete their own products (or admin all products)
  app.post('/api/seller/products', requireSellerOrAdmin, (req: AuthenticatedRequest, res) => {
    const name = sanitizeText(req.body?.name, 100);
    const category = sanitizeText(req.body?.category, 40) as ProductCategory;
    const region = sanitizeText(req.body?.region, 80);
    const unit = sanitizeText(req.body?.unit, 60);
    const description = sanitizeText(req.body?.description, 600);
    const harvestSeason = sanitizeText(req.body?.harvestSeason, 60) || 'Récolte fraîche';
    const priceCfa = Number(req.body?.priceCfa);
    const stock = Number(req.body?.stock);
    const featured = Boolean(req.body?.featured);

    const validCategories: ProductCategory[] = [
      'Fruits',
      'Légumes',
      'Produits frais',
      'Produits de saison',
    ];
    if (
      name.length < 2 ||
      !validCategories.includes(category) ||
      region.length < 2 ||
      unit.length < 2 ||
      !Number.isFinite(priceCfa) ||
      priceCfa <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      res.status(400).json({error: 'Données du produit invalides ou incomplètes.'});
      return;
    }

    const db = ensureDb();
    const seller = db.users.find((u) => u.id === req.authUser?.userId);
    const producerName =
      seller?.farmName || seller?.fullName || req.authUser?.fullName || 'Producteur SEN AGRICOLE';

    const imageUrl = validateSafeImageUrl(req.body?.imageUrl, '/assets/aistudio/image_9e7ca5a6.png');

    const product: StoredProduct = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      name,
      category,
      region,
      producerId: req.authUser?.userId || 'seller',
      producerName,
      unit,
      priceCfa: Math.round(priceCfa),
      stock,
      description:
        description ||
        'Produit agricole frais cultivé localement et vendu en circuit court sur SEN AGRICOLE.',
      imageUrl,
      featured,
      isDemo: false,
      harvestSeason,
    };

    db.products.unshift(product);
    saveDb(db);
    res.status(201).json({product});
  });

  app.put('/api/seller/products/:id', requireSellerOrAdmin, (req: AuthenticatedRequest, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = ensureDb();
    const product = db.products.find((p) => p.id === id);
    if (!product) {
      res.status(404).json({error: 'Produit introuvable.'});
      return;
    }
    if (req.authUser?.role !== 'admin' && product.producerId !== req.authUser?.userId) {
      res.status(403).json({error: 'Vous ne pouvez modifier que vos propres produits.'});
      return;
    }

    if (req.body?.name !== undefined) {
      const n = sanitizeText(req.body.name, 100);
      if (n.length >= 2) product.name = n;
    }
    if (req.body?.category !== undefined) {
      const c = sanitizeText(req.body.category, 40) as ProductCategory;
      if (['Fruits', 'Légumes', 'Produits frais', 'Produits de saison'].includes(c)) {
        product.category = c;
      }
    }
    if (req.body?.region !== undefined) {
      const r = sanitizeText(req.body.region, 80);
      if (r.length >= 2) product.region = r;
    }
    if (req.body?.unit !== undefined) {
      const u = sanitizeText(req.body.unit, 60);
      if (u.length >= 2) product.unit = u;
    }
    if (req.body?.description !== undefined) {
      const d = sanitizeText(req.body.description, 600);
      if (d) product.description = d;
    }
    if (req.body?.priceCfa !== undefined) {
      const p = Number(req.body.priceCfa);
      if (Number.isFinite(p) && p > 0) product.priceCfa = Math.round(p);
    }
    if (req.body?.stock !== undefined) {
      const s = Number(req.body.stock);
      if (Number.isInteger(s) && s >= 0) product.stock = s;
    }
    if (req.body?.imageUrl !== undefined) {
      product.imageUrl = validateSafeImageUrl(req.body.imageUrl, product.imageUrl);
    }
    if (req.body?.featured !== undefined) {
      product.featured = Boolean(req.body.featured);
    }

    saveDb(db);
    res.json({product});
  });

  app.delete('/api/seller/products/:id', requireSellerOrAdmin, (req: AuthenticatedRequest, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = ensureDb();
    const product = db.products.find((p) => p.id === id);
    if (!product) {
      res.status(404).json({error: 'Produit introuvable.'});
      return;
    }
    if (req.authUser?.role !== 'admin' && product.producerId !== req.authUser?.userId) {
      res.status(403).json({error: 'Vous ne pouvez supprimer que vos propres produits.'});
      return;
    }
    db.products = db.products.filter((p) => p.id !== id);
    saveDb(db);
    res.json({ok: true});
  });

  app.get('/api/seller/orders', requireSellerOrAdmin, (req: AuthenticatedRequest, res) => {
    const db = ensureDb();
    if (req.authUser?.role === 'admin') {
      res.json({orders: db.orders});
      return;
    }
    const sellerId = req.authUser?.userId;
    const orders = db.orders.filter((o) =>
      o.items.some((item) => item.sellerId === sellerId)
    );
    res.json({orders});
  });

  app.patch('/api/seller/orders/:id', requireSellerOrAdmin, (req: AuthenticatedRequest, res) => {
    const id = sanitizeText(req.params.id, 80);
    const status = sanitizeText(req.body?.status, 40) as OrderStatus;
    const allowed: OrderStatus[] = ['En attente', 'En préparation', 'Expédiée', 'Livrée'];
    if (!allowed.includes(status)) {
      res.status(400).json({error: 'Statut de commande invalide.'});
      return;
    }
    const db = ensureDb();
    const order = db.orders.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({error: 'Commande introuvable.'});
      return;
    }
    if (
      req.authUser?.role !== 'admin' &&
      !order.items.some((item) => item.sellerId === req.authUser?.userId)
    ) {
      res.status(403).json({error: 'Accès non autorisé à cette commande.'});
      return;
    }
    order.status = status;
    saveDb(db);
    res.json({order});
  });

  // Admin status & bootstrap
  app.get('/api/admin/status', (_req, res) => {
    const db = ensureDb();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const hasAdminUser = db.users.some((u) => u.role === 'admin');
    res.json({
      hasAdminConfigured: hasAdminUser,
      usesEnvPasscode: envPasscode.length > 0,
    });
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(403).json({error: 'Un code administrateur est déjà configuré sur le serveur.'});
      return;
    }
    const db = ensureDb();
    if (db.users.some((u) => u.role === 'admin')) {
      res.status(403).json({error: 'Un compte administrateur existe déjà.'});
      return;
    }
    const fullName = sanitizeText(req.body?.fullName, 100) || 'Administrateur SEN AGRICOLE';
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isValidEmail(email) || password.length < 6) {
      res.status(400).json({error: 'E-mail valide et mot de passe (6+ caractères) requis.'});
      return;
    }
    const {hash, salt} = hashPassword(password);
    const adminUser: StoredUser = {
      id: `adm-${crypto.randomUUID().slice(0, 8)}`,
      fullName,
      email,
      role: 'admin',
      favorites: [],
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    };
    db.users.push(adminUser);
    saveDb(db);
    const token = signToken({
      userId: adminUser.id,
      email: adminUser.email,
      role: 'admin',
      fullName: adminUser.fullName,
    });
    res.status(201).json({token, user: safeUserResponse(adminUser)});
  });

  app.post('/api/admin/login', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (envPasscode.length > 0) {
      const provided = Buffer.from(passcode || password);
      const expected = Buffer.from(envPasscode);
      if (provided.length === expected.length && crypto.timingSafeEqual(provided, expected)) {
        const token = signToken({
          userId: 'env-admin',
          email: 'seyeboubacar221ss@gmail.com',
          role: 'admin',
          fullName: 'Administrateur SEN AGRICOLE',
        });
        res.json({
          token,
          user: {
            id: 'env-admin',
            fullName: 'Administrateur SEN AGRICOLE',
            email: 'seyeboubacar221ss@gmail.com',
            role: 'admin',
            favorites: [],
            createdAt: new Date().toISOString(),
          },
        });
        return;
      }
      res.status(401).json({error: 'Code administrateur invalide.'});
      return;
    }

    const db = ensureDb();
    const admin = db.users.find((u) => u.role === 'admin' && u.email === email);
    if (!admin || !verifyPassword(password, admin.passwordHash, admin.passwordSalt)) {
      res.status(401).json({error: 'Identifiants administrateur invalides.'});
      return;
    }
    const token = signToken({
      userId: admin.id,
      email: admin.email,
      role: 'admin',
      fullName: admin.fullName,
    });
    res.json({token, user: safeUserResponse(admin)});
  });

  // Orders creation (server-authoritative prices + demo payment marking)
  app.post('/api/orders', (req: AuthenticatedRequest, res) => {
    const customerName = sanitizeText(req.body?.customerName, 120);
    const customerPhone = sanitizeText(req.body?.customerPhone, 40);
    const customerLocation = sanitizeText(req.body?.customerLocation, 80) || 'Dakar';
    const deliveryAddress = sanitizeText(req.body?.deliveryAddress, 240);
    const deliveryModeRaw = sanitizeText(req.body?.deliveryMode, 60);
    const comment = sanitizeText(req.body?.comment, 400);
    const paymentMethodRaw = sanitizeText(req.body?.paymentMethod, 40);
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (customerName.length < 2 || customerPhone.length < 6 || deliveryAddress.length < 4) {
      res.status(400).json({
        error: 'Veuillez renseigner votre nom complet, téléphone et adresse de livraison.',
      });
      return;
    }

    const allowedPayments: PaymentMethod[] = [
      'Wave',
      'Orange Money',
      'Free Money',
      'Paiement à la livraison',
      'Carte bancaire',
    ];
    const paymentMethod: PaymentMethod = allowedPayments.includes(
      paymentMethodRaw as PaymentMethod
    )
      ? (paymentMethodRaw as PaymentMethod)
      : 'Paiement à la livraison';

    const deliveryMode =
      deliveryModeRaw === 'Retrait point relais Keur Massar'
        ? 'Retrait point relais Keur Massar'
        : 'Livraison à domicile';

    if (rawItems.length === 0 || rawItems.length > 50) {
      res.status(400).json({error: 'Votre panier est vide.'});
      return;
    }

    const db = ensureDb();
    const orderItems: StoredOrderItem[] = [];
    let subtotalCfa = 0;

    for (const rawItem of rawItems) {
      const productId = sanitizeText(rawItem?.productId, 80);
      const quantity = Number(rawItem?.quantity);
      if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
        res.status(400).json({error: 'Quantité invalide dans le panier.'});
        return;
      }
      const product = db.products.find((p) => p.id === productId);
      if (!product) {
        res.status(404).json({error: 'Un produit sélectionné est introuvable.'});
        return;
      }
      if (product.stock < quantity) {
        res.status(400).json({
          error: `Stock insuffisant pour "${product.name}" (disponible : ${product.stock}).`,
        });
        return;
      }
      const lineTotalCfa = product.priceCfa * quantity;
      subtotalCfa += lineTotalCfa;
      orderItems.push({
        productId: product.id,
        productName: product.name,
        sellerId: product.producerId,
        producerName: product.producerName,
        unit: product.unit,
        unitPriceCfa: product.priceCfa,
        quantity,
        lineTotalCfa,
      });
    }

    for (const item of orderItems) {
      const p = db.products.find((prod) => prod.id === item.productId);
      if (p) p.stock = Math.max(0, p.stock - item.quantity);
    }

    const deliveryFeeCfa =
      deliveryMode === 'Retrait point relais Keur Massar' || subtotalCfa >= 25000
        ? 0
        : 1500;
    const totalCfa = subtotalCfa + deliveryFeeCfa;
    const refNumber = db.orderSequence++;
    const authUser = extractBearer(req);

    const newOrder: StoredOrder = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      reference: `SEN-${refNumber}`,
      userId: authUser ? authUser.userId : null,
      customerName,
      customerPhone,
      customerLocation,
      deliveryAddress,
      deliveryMode,
      comment,
      paymentMethod,
      paymentStatus:
        paymentMethod === 'Paiement à la livraison'
          ? 'À payer à la livraison'
          : 'Démonstration (non débité)',
      items: orderItems,
      subtotalCfa,
      deliveryFeeCfa,
      totalCfa,
      status: 'En attente',
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(newOrder);
    saveDb(db);
    res.status(201).json({order: newOrder});
  });

  app.get('/api/orders/my', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = ensureDb();
    const orders = db.orders.filter((o) => o.userId === req.authUser?.userId);
    res.json({orders});
  });

  // Contact form
  app.post('/api/contact', (req, res) => {
    const fullName = sanitizeText(req.body?.fullName, 100);
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const phone = sanitizeText(req.body?.phone, 30);
    const subject = sanitizeText(req.body?.subject, 140);
    const message = sanitizeText(req.body?.message, 2000);

    if (fullName.length < 2 || !isValidEmail(email) || subject.length < 3 || message.length < 8) {
      res.status(400).json({
        error: 'Veuillez remplir tous les champs obligatoires (message de 8 caractères minimum).',
      });
      return;
    }

    const db = ensureDb();
    const newMsg: StoredMessage = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      fullName,
      email,
      phone,
      subject,
      message,
      status: 'Nouveau',
      createdAt: new Date().toISOString(),
    };
    db.messages.unshift(newMsg);
    saveDb(db);
    res.status(201).json({ok: true, message: newMsg});
  });

  // Admin: Orders & Messages
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    const db = ensureDb();
    res.json({orders: db.orders});
  });

  app.get('/api/admin/messages', requireAdmin, (_req, res) => {
    const db = ensureDb();
    res.json({messages: db.messages});
  });

  app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = ensureDb();
    const msg = db.messages.find((m) => m.id === id);
    if (!msg) {
      res.status(404).json({error: 'Message introuvable.'});
      return;
    }
    msg.status = msg.status === 'Nouveau' ? 'Lu' : 'Nouveau';
    saveDb(db);
    res.json({message: msg});
  });

  // AI Chatbot endpoint ("Assistant SEN AGRICOLE") using @google/genai when configured
  app.post('/api/chat', async (req, res) => {
    const userMessage = sanitizeText(req.body?.message, 800);
    if (!userMessage) {
      res.status(400).json({error: 'Message vide.'});
      return;
    }

    const db = ensureDb();
    const catalogSummary = db.products
      .slice(0, 15)
      .map(
        (p) =>
          `- ${p.name} (${p.category}, ${p.region}) : ${p.priceCfa} FCFA / ${p.unit}, stock ${p.stock}`
      )
      .join('\n');

    if (aiClient) {
      try {
        const response = await aiClient.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: userMessage,
          config: {
            systemInstruction: `Tu es "Assistant SEN AGRICOLE", l'assistant virtuel officiel de la marketplace agricole sénégalaise SEN AGRICOLE (située à Dakar, Keur Massar, Sénégal).
Réponds toujours en français clair, chaleureux et concis (maximum 4 phrases).
Informations vérifiées sur la plateforme :
- Contact : Téléphone / WhatsApp 78 485 73 24, E-mail seyeboubacar221ss@gmail.com, Adresse Dakar, Keur Massar.
- Comment acheter : Aller dans "Produits", filtrer par catégorie ou localisation, ajouter au panier et valider avec Wave, Orange Money, Free Money, Carte bancaire (en démonstration) ou Paiement à la livraison. Livraison gratuite dès 25 000 FCFA ou retrait gratuit à Keur Massar.
- Comment vendre : Cliquer sur "Vendre mes produits" ou créer un compte "Agriculteur / Vendeur" dans "Connexion / Inscription", puis publier des produits avec photo, prix et localisation.
- Produits disponibles actuellement :\n${catalogSummary}`,
          },
        });
        const reply = response.text?.trim();
        if (reply) {
          res.json({reply, mode: 'gemini', configured: true});
          return;
        }
      } catch (err) {
        console.error('Gemini API error in /api/chat:', err);
      }
    }

    // Honest local fallback when GEMINI_API_KEY is not configured or unavailable
    const q = userMessage.toLowerCase();
    let localReply =
      'Je suis en mode assistant guidé (API IA non encore configurée). Vous pouvez consulter le catalogue dans « Produits », créer un compte vendeur via « Vendre mes produits » ou nous écrire sur WhatsApp au 78 485 73 24.';

    if (q.includes('vendre') || q.includes('agriculteur') || q.includes('producteur')) {
      localReply =
        'Pour vendre vos récoltes sur SEN AGRICOLE : cliquez sur « Vendre mes produits » ou créez un compte Agriculteur / Vendeur dans « Connexion ». Vous pourrez ajouter vos fruits et légumes avec photo, prix en FCFA, quantité et localisation.';
    } else if (q.includes('acheter') || q.includes('commander') || q.includes('panier')) {
      localReply =
        'Pour acheter : ouvrez « Produits », filtrez par catégorie ou zone (Keur Massar, Dakar, Niayes, Casamance), ajoutez vos articles au panier puis renseignez votre adresse de livraison.';
    } else if (
      q.includes('paiement') ||
      q.includes('wave') ||
      q.includes('orange') ||
      q.includes('free')
    ) {
      localReply =
        'SEN AGRICOLE propose le Paiement à la livraison ainsi que les interfaces Wave, Orange Money, Free Money et Carte bancaire (actuellement en mode démonstration, sans débit réel).';
    } else if (
      q.includes('contact') ||
      q.includes('whatsapp') ||
      q.includes('adresse') ||
      q.includes('keur massar')
    ) {
      localReply =
        'Vous pouvez nous joindre directement sur WhatsApp ou par téléphone au 78 485 73 24, par e-mail à seyeboubacar221ss@gmail.com, ou à Dakar, Keur Massar, Sénégal.';
    } else {
      const matched = db.products.filter(
        (p) =>
          q.includes(p.name.toLowerCase().split(' ')[0]) ||
          q.includes(p.region.toLowerCase())
      );
      if (matched.length > 0) {
        localReply = `Voici ce que nous avons en catalogue : ${matched
          .slice(0, 3)
          .map((m) => `${m.name} (${m.priceCfa} FCFA / ${m.unit}, ${m.region})`)
          .join(' ; ')}. Rendez-vous dans l’onglet « Produits » pour commander.`;
      }
    }

    res.json({reply: localReply, mode: 'demo', configured: false});
  });

  app.get('/sen-agricole.zip', (_req, res) => {
    const publicZip = path.resolve(process.cwd(), 'public', 'sen-agricole.zip');
    const distZip = path.resolve(process.cwd(), 'dist', 'sen-agricole.zip');
    const targetZip = fs.existsSync(publicZip) ? publicZip : distZip;
    if (!fs.existsSync(targetZip)) {
      res.status(404).json({error: 'Archive ZIP introuvable.'});
      return;
    }
    res.download(targetZip, 'sen-agricole.zip');
  });

  // Vite middleware in dev, static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SEN AGRICOLE marketplace server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SEN AGRICOLE server:', err);
  process.exit(1);
});
