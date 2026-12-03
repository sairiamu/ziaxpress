/**
 * Dev fixtures for Phase 1c showcase.
 * Note: Files outside src/dev and src/app/dev may not import from src/dev.
 */
export type FixtureProduct = {
  id: string;
  title: string;
  price: number;
  isPriceFrom?: boolean;
  storeName: string;
  action: "add" | "choose" | "soldOut";
  slug: string;
};

export type FixtureStore = {
  id: string;
  name: string;
  location: string;
  productCount: number;
  slug: string;
};

export type FixtureOrder = {
  id: string;
  customerName: string;
  total: number;
  status: string;
  date: string;
};

export const FIXTURE_PRODUCTS: FixtureProduct[] = [
  {
    id: "p1",
    title: "Kitenge Ankara Fabric (6 yards)",
    price: 45000,
    storeName: "Mama Aisha Textiles",
    action: "add",
    slug: "kitenge-fabric",
  },
  {
    id: "p2",
    title: "Handwoven Iringa Basket",
    price: 18000,
    storeName: "Ruaha Crafts",
    action: "choose",
    slug: "iringa-basket",
  },
  {
    id: "p3",
    title: "Tanzanite Silver Pendant",
    price: 350000,
    isPriceFrom: true,
    storeName: "Arusha Gems & Jewelry",
    action: "add",
    slug: "tanzanite-pendant",
  },
  {
    id: "p4",
    title: "Organic Kilimanjaro Coffee Beans (1kg)",
    price: 25000,
    storeName: "Kibo Roasters",
    action: "soldOut",
    slug: "kilimanjaro-coffee",
  },
  {
    id: "p5",
    title: "Maasai Beaded Leather Sandals",
    price: 22000,
    storeName: "Simiyu Artisans",
    action: "choose",
    slug: "maasai-sandals",
  },
  {
    id: "p6",
    title: "Zanzibar Spices Gift Box",
    price: 30000,
    storeName: "Stone Town Spices",
    action: "add",
    slug: "zanzibar-spices",
  },
  {
    id: "p7",
    title: "Coconut Wood Serving Spoon Set",
    price: 12000,
    storeName: "Coast Carvings",
    action: "add",
    slug: "coconut-spoons",
  },
  {
    id: "p8",
    title: "Traditional Tingatinga Canvas Painting",
    price: 120000,
    storeName: "Dar Art Collective",
    action: "choose",
    slug: "tingatinga-painting",
  },
  {
    id: "p9",
    title: "Embroidered Kofia Hat",
    price: 15000,
    storeName: "Swahili Tailors",
    action: "choose",
    slug: "kofia-hat",
  },
  {
    id: "p10",
    title: "Pure Honey from Tabora (500ml)",
    price: 14000,
    storeName: "Miombo Apiaries",
    action: "soldOut",
    slug: "tabora-honey",
  },
  {
    id: "p11",
    title: "Handmade Leather Backpack",
    price: 95000,
    storeName: "Safari Goods",
    action: "add",
    slug: "leather-backpack",
  },
  {
    id: "p12",
    title: "Woven Palm Leaf Storage Hamper",
    price: 40000,
    storeName: "Ruaha Crafts",
    action: "choose",
    slug: "palm-hamper",
  },
];

export const FIXTURE_STORES: FixtureStore[] = [
  {
    id: "s1",
    name: "Mama Aisha Textiles",
    location: "Kariakoo, Dar es Salaam",
    productCount: 24,
    slug: "mama-aisha-textiles",
  },
  {
    id: "s2",
    name: "Ruaha Crafts",
    location: "Iringa Town",
    productCount: 18,
    slug: "ruaha-crafts",
  },
  {
    id: "s3",
    name: "Arusha Gems & Jewelry",
    location: "Clock Tower, Arusha",
    productCount: 9,
    slug: "arusha-gems",
  },
  {
    id: "s4",
    name: "Kibo Roasters",
    location: "Moshi Urban",
    productCount: 12,
    slug: "kibo-roasters",
  },
  {
    id: "s5",
    name: "Stone Town Spices",
    location: "Stone Town, Zanzibar",
    productCount: 30,
    slug: "stone-town-spices",
  },
  {
    id: "s6",
    name: "Safari Goods",
    location: "Njiro, Arusha",
    productCount: 15,
    slug: "safari-goods",
  },
];

export const FIXTURE_ORDERS: FixtureOrder[] = [
  {
    id: "ORD-9021",
    customerName: "Juma Hassan",
    total: 45000,
    status: "Pending Verification",
    date: "Today, 14:25",
  },
  {
    id: "ORD-9020",
    customerName: "Baraka Mwakyusa",
    total: 350000,
    status: "Confirmed",
    date: "Today, 11:10",
  },
  {
    id: "ORD-9019",
    customerName: "Neema Kimaro",
    total: 30000,
    status: "Dispatched",
    date: "Yesterday",
  },
  {
    id: "ORD-9018",
    customerName: "Amina Juma",
    total: 18000,
    status: "Delivered",
    date: "2 days ago",
  },
  {
    id: "ORD-9017",
    customerName: "Rashid Omar",
    total: 95000,
    status: "Confirmed",
    date: "3 days ago",
  },
  {
    id: "ORD-9016",
    customerName: "Grace Mushi",
    total: 25000,
    status: "Delivered",
    date: "3 days ago",
  },
  {
    id: "ORD-9015",
    customerName: "Hassan Ally",
    total: 120000,
    status: "Cancelled",
    date: "4 days ago",
  },
  {
    id: "ORD-9014",
    customerName: "Zainab Bakari",
    total: 22000,
    status: "Delivered",
    date: "5 days ago",
  },
  {
    id: "ORD-9013",
    customerName: "David Mollel",
    total: 40000,
    status: "Dispatched",
    date: "6 days ago",
  },
  {
    id: "ORD-9012",
    customerName: "Sarah John",
    total: 14000,
    status: "Delivered",
    date: "1 week ago",
  },
];
