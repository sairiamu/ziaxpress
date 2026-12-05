/**
 * In-memory seller fixture store for dev & test use.
 * Implements seller isolation, >30 products, >30 orders, delivery options, payment instructions, settings, and mutations.
 */
import {
  OrderStatus,
  PaymentStatus,
  ProductStatus,
  SellerApplicationStatus,
} from "@/config/statuses";

export type SellerProfile = {
  id: string;
  name: string;
  sellerStatus: SellerApplicationStatus;
};

export type ProductOption = {
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  label: string;
  combination: Record<string, string>;
  price?: number;
  quantity: number;
  enabled: boolean;
};

export type FixtureProductItem = {
  id: string;
  sellerId: string;
  title: string;
  description?: string;
  brand: string;
  price: number;
  quantity: number;
  slug: string;
  status: ProductStatus;
  expiresAt: string | null;
  createdAt: string;
  thumbnail: string;
  deletedAt?: string | null;
  options?: ProductOption[];
  variants?: ProductVariant[];
};

export type StockMovementItem = {
  id: string;
  productId: string;
  sellerId: string;
  delta: number;
  previousStock: number;
  resultingStock: number;
  reason: string;
  source: "manual" | "order" | "cancel" | "expiry";
  actor: string;
  createdAt: string;
  variantId?: string;
  variantLabel?: string;
};

export type StockAlertItem = {
  id: string;
  sellerId: string;
  productId: string;
  productTitle: string;
  quantity: number;
  type: "low_stock" | "out_of_stock";
  createdAt: string;
  read: boolean;
};

export type FixtureOrderItem = {
  id: string;
  sellerId: string;
  customerName: string;
  customerPhone?: string;
  deliveryOptionName: string;
  location: string;
  total: number;
  fulfilmentStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  items: { title: string; quantity: number; unitPrice: number }[];
  paymentDetails?: {
    payerPhone: string;
    network: string;
    reference: string;
    screenshotUrl?: string;
  };
  auditLog: { timestamp: string; action: string; actor: string; details: string }[];
  rejectionReason?: string;
};

export type FixtureDeliveryOption = {
  id: string;
  sellerId: string;
  name: string;
  contactPhone?: string;
  places: string[];
  price: number;
  active: boolean;
};

export type MobileMoneyInstruction = {
  id: string;
  network: string;
  phone: string;
  accountName: string;
};

export type BankTransferInstruction = {
  id: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
};

export type StoreSettingsData = {
  storeName: string;
  description: string;
  callPhone: string;
  whatsappPhone: string;
  language: string;
  theme: string;
};

export const SEED_REGIONS = [
  "Dar es Salaam",
  "Arusha",
  "Mwanza",
  "Dodoma",
  "Mbeya",
  "Zanzibar",
  "Kilimanjaro",
  "Tanga",
  "Morogoro",
  "Tabora",
];

export function isValidOrderState(fulfilment: OrderStatus, payment: PaymentStatus): boolean {
  switch (payment) {
    case "awaiting_payment":
      return ["placed", "cancelled", "expired"].includes(fulfilment);
    case "submitted":
      return ["placed", "processing", "cancelled"].includes(fulfilment);
    case "confirmed":
      return ["processing", "shipped", "delivered"].includes(fulfilment);
    case "rejected":
      return ["placed", "cancelled"].includes(fulfilment);
    case "expired":
      return ["expired", "cancelled"].includes(fulfilment);
    default:
      return false;
  }
}

class SellerFixtureStore {
  private currentSellerId: string = "seller-1";

  private sellers: Record<string, SellerProfile> = {
    "seller-1": {
      id: "seller-1",
      name: "Mama Aisha Textiles & Crafts",
      sellerStatus: "approved",
    },
    "seller-2": {
      id: "seller-2",
      name: "Kili Fresh Produce",
      sellerStatus: "pending_review",
    },
  };

  private products: FixtureProductItem[] = [];
  private orders: FixtureOrderItem[] = [];
  private deliveryOptions: FixtureDeliveryOption[] = [];
  private stockMovements: StockMovementItem[] = [];
  private stockAlerts: StockAlertItem[] = [];
  private paymentInstructions: Record<
    string,
    { mobileMoney: MobileMoneyInstruction[]; bankTransfer: BankTransferInstruction[] }
  > = {
    "seller-1": {
      mobileMoney: [
        { id: "mm-1", network: "M-Pesa", phone: "+255712345678", accountName: "Mama Aisha" },
      ],
      bankTransfer: [
        {
          id: "bank-1",
          bankName: "NMB Bank",
          accountNumber: "1234567890",
          accountName: "Mama Aisha Crafts",
        },
      ],
    },
  };
  private settings: Record<string, StoreSettingsData> = {
    "seller-1": {
      storeName: "Mama Aisha Textiles & Crafts",
      description: "Authentic Tanzanian crafts and textiles",
      callPhone: "+255712345678",
      whatsappPhone: "+255712345678",
      language: "en",
      theme: "system",
    },
  };

  constructor() {
    this.seed();
  }

  public reset(): void {
    this.products = [];
    this.orders = [];
    this.deliveryOptions = [];
    this.stockMovements = [];
    this.stockAlerts = [];
    this.paymentInstructions = {};
    this.settings = {};
    this.seed();
  }

  // FIXTURE ONLY: replace with ownership check bound to the authenticated user id before wiring persistent data.
  public getFixtureSellerId(): string {
    return this.currentSellerId;
  }

  public setCurrentSellerId(id: string): void {
    this.currentSellerId = id;
  }

  public getSeller(sellerId: string): SellerProfile {
    return this.sellers[sellerId] || this.sellers["seller-1"]!;
  }

  public setSellerStatus(sellerId: string, status: SellerApplicationStatus): void {
    if (this.sellers[sellerId]) {
      this.sellers[sellerId]!.sellerStatus = status;
    }
  }

  private checkStockCrossing(product: FixtureProductItem, oldQty: number, newQty: number) {
    if (newQty > 5) {
      for (const alert of this.stockAlerts) {
        if (alert.productId === product.id && !alert.read) {
          alert.read = true;
        }
      }
      return;
    }

    if (oldQty > 0 && newQty === 0) {
      const hasUnreadOut = this.stockAlerts.some(
        (a) => a.productId === product.id && a.type === "out_of_stock" && !a.read
      );
      if (!hasUnreadOut) {
        this.stockAlerts.unshift({
          id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          sellerId: product.sellerId,
          productId: product.id,
          productTitle: product.title,
          quantity: 0,
          type: "out_of_stock",
          createdAt: new Date().toISOString(),
          read: false,
        });
      }
    } else if (oldQty > 5 && newQty > 0 && newQty <= 5) {
      const hasUnreadLow = this.stockAlerts.some(
        (a) => a.productId === product.id && a.type === "low_stock" && !a.read
      );
      if (!hasUnreadLow) {
        this.stockAlerts.unshift({
          id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          sellerId: product.sellerId,
          productId: product.id,
          productTitle: product.title,
          quantity: newQty,
          type: "low_stock",
          createdAt: new Date().toISOString(),
          read: false,
        });
      }
    }
  }

  private seed() {
    const now = Date.now();
    const day = 86400000;

    const brands = [
      "Kitenge Co",
      "Arusha Handcrafted",
      "Kilimanjaro Roasters",
      "Swahili Artisans",
      "Zanzibar Spices Ltd",
    ];

    const shortNouns = [
      "Kitenge fabric",
      "Ankara dress",
      "Iringa basket",
      "Coffee beans",
      "Leather sandals",
      "Spice box",
      "Wooden spoon",
      "Canvas art",
      "Swahili kofia",
      "Organic honey",
      "Leather backpack",
      "Beaded necklace",
      "Kikoi wrap",
      "Coconut bowl",
      "Sisal mat",
      "Banana gin",
      "Clay pot",
      "Brass bangle",
      "Wooden stool",
      "Handmade soap",
      "Canvas tote",
      "Cotton shirt",
      "Palm basket",
      "Beaded belt",
      "Silver ring",
      "Woven hat",
      "Carved mask",
      "Shell necklace",
      "Baobab oil",
      "Mango tray",
      "Titanium flask",
      "Silk scarf",
      "Raffia bag",
      "Copper kettle",
      "Bronze statue",
    ];

    for (let i = 1; i <= 35; i++) {
      let status: ProductStatus = "published";
      let expiresAt: string | null = new Date(now + 45 * day).toISOString();
      let quantity = 15;

      if (i === 1) {
        expiresAt = new Date(now + 3 * day).toISOString();
      } else if (i === 2) {
        expiresAt = new Date(now - 5 * day).toISOString();
        status = "published";
      } else if (i === 3) {
        quantity = 0;
      } else if (i === 4 || i === 12 || i === 20) {
        quantity = 3;
      } else if (i > 30) {
        status = "draft";
        expiresAt = null;
      }

      const title = shortNouns[(i - 1) % shortNouns.length] || "Item";
      const pItem: FixtureProductItem = {
        id: `prod-${i}`,
        sellerId: "seller-1",
        title,
        brand: brands[i % brands.length] || "General Brand",
        price: i * 3500 + 10000,
        quantity,
        slug: `product-${i}-${i}`,
        status,
        expiresAt,
        createdAt: new Date(now - i * day).toISOString(),
        thumbnail: `https://picsum.photos/seed/prod-${i}/200/200`,
      };
      this.products.push(pItem);
      if (quantity <= 5) {
        this.checkStockCrossing(pItem, 10, quantity);
      }
    }

    for (let i = 1; i <= 5; i++) {
      this.products.push({
        id: `seller2-prod-${i}`,
        sellerId: "seller-2",
        title: `Fresh crop ${i}`,
        brand: "Other Brand",
        price: 20000,
        quantity: 10,
        slug: `seller2-prod-${i}`,
        status: "published",
        expiresAt: new Date(now + 60 * day).toISOString(),
        createdAt: new Date().toISOString(),
        thumbnail: `https://picsum.photos/seed/s2-${i}/200/200`,
        deletedAt: null,
      });
    }

    const customers = [
      "Juma Hassan",
      "Baraka Mwakyusa",
      "Neema Kimaro",
      "Amina Juma",
      "Rashid Omar",
      "Grace Mushi",
      "Hassan Ally",
      "Zainab Bakari",
      "David Mollel",
      "Sarah John",
    ];

    const validPairs: Array<{ payment: PaymentStatus; fulfilment: OrderStatus }> = [
      { payment: "awaiting_payment", fulfilment: "placed" },
      { payment: "awaiting_payment", fulfilment: "cancelled" },
      { payment: "awaiting_payment", fulfilment: "expired" },
      { payment: "submitted", fulfilment: "placed" },
      { payment: "submitted", fulfilment: "processing" },
      { payment: "submitted", fulfilment: "cancelled" },
      { payment: "confirmed", fulfilment: "processing" },
      { payment: "confirmed", fulfilment: "shipped" },
      { payment: "confirmed", fulfilment: "delivered" },
      { payment: "rejected", fulfilment: "placed" },
      { payment: "rejected", fulfilment: "cancelled" },
      { payment: "expired", fulfilment: "expired" },
      { payment: "expired", fulfilment: "cancelled" },
    ];

    for (let i = 1; i <= 35; i++) {
      const pair = validPairs[(i - 1) % validPairs.length]!;
      const productTitle = shortNouns[(i - 1) % shortNouns.length] || "Item";

      this.orders.push({
        id: `ORD-90${i < 10 ? `0${i}` : i}`,
        sellerId: "seller-1",
        customerName: customers[i % customers.length] || "Customer",
        customerPhone: i % 2 === 0 ? `+25571${i}234567` : undefined,
        deliveryOptionName: i % 2 === 0 ? "Express Delivery" : "Standard Door Delivery",
        location: `${SEED_REGIONS[i % SEED_REGIONS.length]}, Tanzania`,
        total: i * 12000 + 15000,
        fulfilmentStatus: pair.fulfilment,
        paymentStatus: pair.payment,
        createdAt: new Date(now - i * 3600000 * 4).toISOString(),
        items: [
          { title: productTitle, quantity: 2, unitPrice: 22500 },
          ...(i % 3 === 0
            ? [
                {
                  title: shortNouns[(i + 2) % shortNouns.length] || "Accessory",
                  quantity: 1,
                  unitPrice: 18000,
                },
              ]
            : []),
        ],
        paymentDetails:
          pair.payment === "submitted" ||
          pair.payment === "confirmed" ||
          pair.payment === "rejected"
            ? {
                payerPhone: `+255712${i}34567`,
                network: "M-Pesa",
                reference: `TXN987654${i}`,
              }
            : undefined,
        auditLog: [
          {
            timestamp: new Date(now - i * 3600000 * 4).toISOString(),
            action: "ORDER_PLACED",
            actor: "customer",
            details: "Order placed successfully",
          },
        ],
      });
    }

    this.orders.push({
      id: `ORD-S2-01`,
      sellerId: "seller-2",
      customerName: "Buyer Two",
      customerPhone: "+255765432109",
      deliveryOptionName: "Local Pickup",
      location: "Arusha, Tanzania",
      total: 50000,
      fulfilmentStatus: "placed",
      paymentStatus: "awaiting_payment",
      createdAt: new Date().toISOString(),
      items: [{ title: "Fresh crop 1", quantity: 1, unitPrice: 50000 }],
      auditLog: [],
    });

    this.deliveryOptions.push(
      {
        id: "del-1",
        sellerId: "seller-1",
        name: "Standard Delivery (Dar es Salaam)",
        contactPhone: "+255712345678",
        places: ["Dar es Salaam", "Pwani"],
        price: 5000,
        active: true,
      },
      {
        id: "del-2",
        sellerId: "seller-1",
        name: "Nationwide Courier (All Regions)",
        contactPhone: "+255712345678",
        places: SEED_REGIONS,
        price: 15000,
        active: true,
      },
      {
        id: "del-3",
        sellerId: "seller-1",
        name: "In-Store Pickup (Kariakoo)",
        contactPhone: undefined,
        places: ["Dar es Salaam"],
        price: 0,
        active: false,
      }
    );
  }

  public getProducts(sellerId: string): FixtureProductItem[] {
    return this.products.filter((p) => p.sellerId === sellerId && !p.deletedAt);
  }

  public getProduct(sellerId: string, productId: string): FixtureProductItem | undefined {
    return this.products.find((p) => p.id === productId && p.sellerId === sellerId && !p.deletedAt);
  }

  public updateProductStub(
    sellerId: string,
    productId: string,
    data: {
      title: string;
      description?: string;
      category?: string;
      brand?: string;
      price?: number;
      quantity?: number;
      status?: ProductStatus;
      options?: ProductOption[];
      variants?: ProductVariant[];
    }
  ): boolean {
    const product = this.getProduct(sellerId, productId);
    if (!product) return false;
    product.title = data.title;
    if (data.description !== undefined) product.description = data.description;
    if (data.brand !== undefined) product.brand = data.brand;
    if (data.price !== undefined) product.price = data.price;
    if (data.options !== undefined) product.options = data.options;
    if (data.variants !== undefined) {
      product.variants = data.variants;
      const oldQty = product.quantity;
      const newQty = product.variants
        .filter((v) => v.enabled)
        .reduce((sum, v) => sum + v.quantity, 0);
      product.quantity = newQty;
      this.checkStockCrossing(product, oldQty, newQty);
    } else if (data.quantity !== undefined && data.quantity !== product.quantity) {
      const oldQty = product.quantity;
      product.quantity = data.quantity;
      this.checkStockCrossing(product, oldQty, data.quantity);
    }
    if (data.status !== undefined) product.status = data.status;
    return true;
  }

  public deleteProductStub(sellerId: string, productId: string): boolean {
    const product = this.getProduct(sellerId, productId);
    if (!product) return false;
    product.deletedAt = new Date().toISOString();
    return true;
  }

  public duplicateProductStub(
    sellerId: string,
    sourceProductId: string,
    copySuffix: string = " (copy)"
  ): FixtureProductItem | undefined {
    const source = this.getProduct(sellerId, sourceProductId);
    if (!source) return undefined;

    const newId = `prod-dup-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const newTitle = `${source.title}${copySuffix}`.slice(0, 120);
    const newSlug = `product-dup-${Date.now()}`;

    const newProduct: FixtureProductItem = {
      ...source,
      id: newId,
      title: newTitle,
      slug: newSlug,
      status: "draft",
      expiresAt: null,
      createdAt: new Date().toISOString(),
      deletedAt: null,
      options: source.options ? JSON.parse(JSON.stringify(source.options)) : undefined,
      variants: source.variants ? JSON.parse(JSON.stringify(source.variants)) : undefined,
    };

    this.products.unshift(newProduct);
    if (newProduct.quantity <= 5) {
      this.checkStockCrossing(newProduct, 10, newProduct.quantity);
    }
    return newProduct;
  }

  public addProductStub(
    sellerId: string,
    data: {
      title: string;
      description?: string;
      category?: string;
      brand?: string;
      price?: number;
      quantity?: number;
      status: ProductStatus;
      thumbnail?: string;
      options?: ProductOption[];
      variants?: ProductVariant[];
    }
  ): FixtureProductItem {
    const now = Date.now();
    const variants = data.variants;
    const qty =
      variants && variants.length > 0
        ? variants.filter((v) => v.enabled).reduce((sum, v) => sum + v.quantity, 0)
        : (data.quantity ?? 10);

    const newProduct: FixtureProductItem = {
      id: `prod-new-${now}-${Math.random().toString(36).substr(2, 4)}`,
      sellerId,
      title: data.title,
      description: data.description || "",
      brand: data.brand || "General Brand",
      price: data.price || 10000,
      quantity: qty,
      slug: `product-new-${now}`,
      status: data.status,
      expiresAt: data.status === "published" ? new Date(now + 90 * 86400000).toISOString() : null,
      createdAt: new Date(now).toISOString(),
      thumbnail: data.thumbnail || `https://picsum.photos/seed/new-${now}/200/200`,
      deletedAt: null,
      options: data.options,
      variants: data.variants,
    };
    this.products.unshift(newProduct);
    this.checkStockCrossing(newProduct, 10, qty);
    return newProduct;
  }

  public adjustStock(
    sellerId: string,
    productId: string,
    quantityValue: number,
    mode: "add" | "remove" | "set",
    reason: string = "",
    actor: string = sellerId,
    source: "manual" | "order" | "cancel" | "expiry" = "manual",
    variantId?: string
  ): FixtureProductItem {
    const product = this.getProduct(sellerId, productId);
    if (!product) {
      throw new Error("Product not found");
    }

    let targetVariant = undefined;
    let previousStock = product.quantity;
    let resultingStock = previousStock;
    let delta = 0;

    if (variantId && product.variants && product.variants.length > 0) {
      targetVariant = product.variants.find((v) => v.id === variantId);
      if (!targetVariant) {
        throw new Error("Variant not found");
      }
      previousStock = targetVariant.quantity;
      if (mode === "add") {
        delta = quantityValue;
        resultingStock = previousStock + delta;
      } else if (mode === "remove") {
        delta = -quantityValue;
        resultingStock = previousStock + delta;
      } else if (mode === "set") {
        resultingStock = quantityValue;
        delta = resultingStock - previousStock;
      }
      if (resultingStock < 0) {
        throw new Error("Cannot reduce stock below 0");
      }
      targetVariant.quantity = resultingStock;

      const oldProdQty = product.quantity;
      const newProdQty = product.variants
        .filter((v) => v.enabled)
        .reduce((sum, v) => sum + v.quantity, 0);
      product.quantity = newProdQty;
      this.checkStockCrossing(product, oldProdQty, newProdQty);
    } else {
      previousStock = product.quantity;
      if (mode === "add") {
        delta = quantityValue;
        resultingStock = previousStock + delta;
      } else if (mode === "remove") {
        delta = -quantityValue;
        resultingStock = previousStock + delta;
      } else if (mode === "set") {
        resultingStock = quantityValue;
        delta = resultingStock - previousStock;
      }
      if (resultingStock < 0) {
        throw new Error("Cannot reduce stock below 0");
      }
      product.quantity = resultingStock;
      this.checkStockCrossing(product, previousStock, resultingStock);
    }

    this.stockMovements.unshift({
      id: `mov-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      productId,
      sellerId,
      delta,
      previousStock,
      resultingStock: targetVariant ? targetVariant.quantity : product.quantity,
      reason:
        reason.trim() ||
        (mode === "add" ? "Restock" : mode === "remove" ? "Correction" : "Manual set"),
      source,
      actor,
      createdAt: new Date().toISOString(),
      variantId: targetVariant?.id,
      variantLabel: targetVariant?.label,
    });

    return product;
  }

  public getStockMovements(sellerId: string, productId: string): StockMovementItem[] {
    return this.stockMovements
      .filter((m) => m.sellerId === sellerId && m.productId === productId)
      .slice(0, 20);
  }

  public getStockAlerts(sellerId: string): StockAlertItem[] {
    return this.stockAlerts
      .filter((a) => a.sellerId === sellerId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public markStockAlertRead(sellerId: string, alertId: string | "all"): void {
    if (alertId === "all") {
      for (const alert of this.stockAlerts) {
        if (alert.sellerId === sellerId) {
          alert.read = true;
        }
      }
    } else {
      const alert = this.stockAlerts.find((a) => a.id === alertId && a.sellerId === sellerId);
      if (alert) {
        alert.read = true;
      }
    }
  }

  public getOrders(sellerId: string): FixtureOrderItem[] {
    return this.orders.filter((o) => o.sellerId === sellerId);
  }

  public getDeliveryOptions(sellerId: string): FixtureDeliveryOption[] {
    return this.deliveryOptions.filter((d) => d.sellerId === sellerId);
  }

  public getPaymentInstructions(sellerId: string) {
    return (
      this.paymentInstructions[sellerId] || {
        mobileMoney: [],
        bankTransfer: [],
      }
    );
  }

  public savePaymentInstructions(
    sellerId: string,
    data: { mobileMoney: MobileMoneyInstruction[]; bankTransfer: BankTransferInstruction[] }
  ): void {
    this.paymentInstructions[sellerId] = data;
  }

  public getSettings(sellerId: string): StoreSettingsData {
    return (
      this.settings[sellerId] || {
        storeName: "My Store",
        description: "",
        callPhone: "",
        whatsappPhone: "",
        language: "en",
        theme: "system",
      }
    );
  }

  public saveSettings(sellerId: string, data: StoreSettingsData): void {
    this.settings[sellerId] = data;
  }

  public publishProduct(sellerId: string, productId: string): boolean {
    const seller = this.getSeller(sellerId);
    if (seller.sellerStatus !== "approved") {
      throw new Error("Publishing is blocked when seller status is not approved.");
    }
    const product = this.products.find((p) => p.id === productId && p.sellerId === sellerId);
    if (!product) return false;
    product.status = "published";
    return true;
  }

  public unpublishProduct(sellerId: string, productId: string): boolean {
    const product = this.products.find((p) => p.id === productId && p.sellerId === sellerId);
    if (!product) return false;
    product.status = "unpublished";
    return true;
  }

  public renewProduct(sellerId: string, productId: string): boolean {
    const product = this.products.find((p) => p.id === productId && p.sellerId === sellerId);
    if (!product) return false;
    const LISTING_DURATION_DAYS = 90;
    const now = Date.now();
    product.expiresAt = new Date(now + LISTING_DURATION_DAYS * 86400000).toISOString();
    if (product.status === "expired" || product.status === "unpublished") {
      product.status = "published";
    }
    return true;
  }

  public verifyPayment(
    sellerId: string,
    orderId: string,
    action: "confirm" | "reject",
    rejectionReason?: string
  ): boolean {
    const order = this.orders.find((o) => o.id === orderId && o.sellerId === sellerId);
    if (!order) return false;

    if (order.paymentStatus !== "submitted") {
      throw new Error(`Illegal payment transition from ${order.paymentStatus} to ${action}.`);
    }

    const oldStatus = order.paymentStatus;
    if (action === "confirm") {
      order.paymentStatus = "confirmed";
    } else {
      if (!rejectionReason) throw new Error("Rejection reason is required");
      order.paymentStatus = "rejected";
      order.rejectionReason = rejectionReason;
    }

    order.auditLog.push({
      timestamp: new Date().toISOString(),
      action: `PAYMENT_${action.toUpperCase()}`,
      actor: sellerId,
      details: `Payment transitioned from ${oldStatus} to ${order.paymentStatus}${rejectionReason ? `: ${rejectionReason}` : ""}`,
    });

    return true;
  }

  public toggleDeliveryOption(sellerId: string, optionId: string): boolean {
    const option = this.deliveryOptions.find((d) => d.id === optionId && d.sellerId === sellerId);
    if (!option) return false;
    option.active = !option.active;
    return true;
  }

  public deleteDeliveryOption(sellerId: string, optionId: string): boolean {
    const index = this.deliveryOptions.findIndex(
      (d) => d.id === optionId && d.sellerId === sellerId
    );
    if (index === -1) return false;
    this.deliveryOptions.splice(index, 1);
    return true;
  }

  public addDeliveryOption(
    sellerId: string,
    data: { name: string; contactPhone?: string; places: string[]; price: number; active: boolean }
  ): FixtureDeliveryOption {
    const newOpt: FixtureDeliveryOption = {
      id: `del-${Date.now()}`,
      sellerId,
      ...data,
    };
    this.deliveryOptions.push(newOpt);
    return newOpt;
  }
}

export const sellerStore = new SellerFixtureStore();
// FIXTURE ONLY: replace with ownership check bound to the authenticated user id before wiring persistent data.
export function getFixtureSeller(): string {
  return sellerStore.getFixtureSellerId();
}
