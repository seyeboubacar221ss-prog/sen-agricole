export type PageId =
  | 'accueil'
  | 'produits'
  | 'agriculteurs'
  | 'apropos'
  | 'contact'
  | 'connexion'
  | 'client'
  | 'vendeur'
  | 'admin';

export type ProductCategory =
  | 'Fruits'
  | 'Légumes'
  | 'Produits frais'
  | 'Produits de saison';

export interface Product {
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

export type UserRole = 'buyer' | 'seller' | 'admin';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  address?: string;
  farmName?: string;
  role: UserRole;
  favorites: string[];
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'En attente' | 'En préparation' | 'Expédiée' | 'Livrée';

export type PaymentMethod =
  | 'Wave'
  | 'Orange Money'
  | 'Free Money'
  | 'Paiement à la livraison'
  | 'Carte bancaire';

export type DeliveryMode = 'Livraison à domicile' | 'Retrait point relais Keur Massar';

export interface OrderItem {
  productId: string;
  productName: string;
  sellerId: string;
  producerName: string;
  unit: string;
  unitPriceCfa: number;
  quantity: number;
  lineTotalCfa: number;
}

export interface Order {
  id: string;
  reference: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  customerLocation: string;
  deliveryAddress: string;
  deliveryMode: DeliveryMode;
  comment: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Démonstration (non débité)' | 'À payer à la livraison';
  items: OrderItem[];
  subtotalCfa: number;
  deliveryFeeCfa: number;
  totalCfa: number;
  status: OrderStatus;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'Nouveau' | 'Lu';
  createdAt: string;
}
