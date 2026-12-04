export type ProductCardVM = {
  id: string;
  slug: string;
  title: string;
  price: number;
  isPriceFrom?: boolean;
  storeName?: string;
  image?: { id: string; alt: string };
  action: "add" | "choose" | "soldOut";
  actionLabel?: string;
};

export type FeaturedSlide = {
  id: string;
  type: "product" | "ad";
  sponsored?: boolean;
  product?: ProductCardVM;
  ad?: {
    title: string;
    subtitle: string;
    image?: { id: string; alt: string };
    ctaLabel?: string;
    ctaHref?: string;
  };
};

export type ProductPageVM = {
  id: string;
  slug: string;
  title: string;
  description: string;
  brand?: string;
  condition?: "new" | "used";
  categorySlug: string;
  categoryName: string;
  listedDate?: string;
  isExpired?: boolean;
  price?: number;
  isPriceFrom?: boolean;
  images: { id: string; alt: string; url?: string }[];
  optionGroups: {
    id: string;
    name: string;
    values: { id: string; label: string }[];
  }[];
  variants: {
    id: string;
    optionValueIds: Record<string, string>;
    priceTzs: number;
    stock: number;
  }[];
  store: {
    slug: string;
    name: string;
    location: string;
    verified?: boolean;
    callPhone?: string;
    whatsappPhone?: string;
    paymentTypes: ("mobile_money" | "bank_transfer")[];
    delivery: {
      regionNames: string[];
      minFeeTzs?: number;
      pickup: boolean;
    };
  };
  moreFromShop: ProductCardVM[];
  similarProducts?: ProductCardVM[];
};

export type ProductDetailVM = {
  id: string;
  slug: string;
  title: string;
  description: string;
  brand?: string;
  categorySlug: string;
  images: { id: string; alt: string }[];
  optionGroups: {
    id: string;
    name: string;
    values: { id: string; label: string }[];
  }[];
  variants: {
    id: string;
    optionValueIds: Record<string, string>; // group_id -> value_id
    priceTzs: number;
    stock: number;
  }[];
  store: {
    slug: string;
    name: string;
    location: string;
    callPhone?: string;
    whatsappPhone?: string;
    paymentTypes: ("mobile_money" | "bank_transfer")[];
    delivery: {
      regionNames: string[];
      minFeeTzs?: number;
      pickup: boolean;
    };
  };
};

export type StoreVM = {
  id: string;
  slug: string;
  name: string;
  location: string;
  productCount: number;
  callPhone?: string;
  whatsappPhone?: string;
  paymentTypes: ("mobile_money" | "bank_transfer")[];
  delivery: {
    regionNames: string[];
    minFeeTzs?: number;
    pickup: boolean;
  };
};

export type SearchResultsVM = {
  query?: string;
  tab: "products" | "shops";
  products: ProductCardVM[];
  shops: StoreVM[];
  totalCount: number;
  page: number;
  totalPages: number;
};
