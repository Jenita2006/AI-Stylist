export interface Product {
  id: string;
  name: string;
  designer: string;
  description: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  collection: string; // e.g. 'casual', 'wedding', 'sarees'
  image: string;
  fabric: string; // Silk, Chiffon, Linen, Velvet, Cotton, Organza
  colors: string[];
  style: string; // Minimalist, Avant-Garde, Bohemian, Royal, Chic
  trend: string; // Summer Pastel, Floral Revival, Metallic Glitz, Timeless Gold
  occasion: string; // Office, Festival, Party, Wedding, Beach
  isNew?: boolean;
  isBestseller?: boolean;
  recentlyViewedAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface UserProfile {
  email: string;
  name: string;
  isLoggedIn: boolean;
  city?: string;
  state?: string;
  pinCode?: string;
  address?: string;
  isMuseMember: boolean;
  museMembershipDate?: string;
  recentlyViewedIds?: string[];
}

export interface OrderRecord {
  id: string;
  date: string;
  items: {
    productName: string;
    quantity: number;
    price: number;
    size: string;
    color: string;
    image: string;
  }[];
  totalAmount: number;
  subtotal: number;
  discount: number;
  taxes: number;
  deliveryCharges: number;
  giftWrapCost?: number;
  status: 'confirmed' | 'processing' | 'packed' | 'shipped' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned';
  trackingNumber: string;
  estimatedDelivery: string;
  address: string;
  paymentMethod: string;
  deliveryMethod: string;
  deliveryPartner: string;
  currentLocation: string;
  couponCode?: string;
  rewardPointsEarned?: number;
  rating?: number;
  reviewText?: string;
  reviewPhotos?: string[];
  sharedToCircle?: boolean;
}

export interface AIStudioLook {
  id: string;
  matchScore: number;
  title: string;
  outfit: string;
  colorPalette: string[];
  colorExplanation: string;
  accessories: {
    handbag: string;
    footwear: string;
    earrings: string;
    necklace: string;
    bangles?: string;
    bracelet?: string;
    ring?: string;
  };
  makeup: {
    lipstick: string;
    blush: string;
    eyeshadow: string;
    nailColors: string;
  };
  hairstyle: string;
}

export interface AIStudioAnalysis {
  skinTone: string;
  faceShape: string;
  bodyType: string;
  recommendedColors: string[];
  colorPhilosophy?: string;
  suggestedOutfits: string[];
  accessories: {
    handbag: string;
    footwear: string;
    earrings: string;
    necklace: string;
    bangles?: string;
    bracelet?: string;
    ring?: string;
    watch?: string;
    sandals?: string;
    heels?: string;
    jewelry?: string;
  };
  makeupShades: {
    lipstick: string;
    blush: string;
    eyeshadow: string;
    nailColors?: string;
  };
  hairstyles?: string;
  looks?: AIStudioLook[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}
