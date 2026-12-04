import "server-only";
import { sellerStore, getCurrentSeller } from "@/dev/fixtures/seller/store";
import { DashboardViewModel } from "./view-models";

export async function getDashboardData(
  sellerId: string = getCurrentSeller(),
  searchQuery?: string,
  _now: Date = new Date()
): Promise<DashboardViewModel> {
  const seller = sellerStore.getSeller(sellerId);
  const products = sellerStore.getProducts(sellerId);
  const orders = sellerStore.getOrders(sellerId);

  // Stats calculation
  const needsVerificationCount = orders.filter((o) => o.paymentStatus === "submitted").length;
  const awaitingPaymentCount = orders.filter((o) => o.paymentStatus === "awaiting_payment").length;
  const inProgressCount = orders.filter((o) =>
    ["placed", "processing", "shipped"].includes(o.fulfilmentStatus)
  ).length;

  const outOfStockCount = products.filter((p) => p.quantity === 0).length;
  const lowStockCount = products.filter((p) => p.quantity > 0 && p.quantity <= 5).length;
  const lowOrOutOfStockCount = outOfStockCount + lowStockCount;

  // Filter orders by q if provided
  let filteredOrders = orders;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filteredOrders = orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.items.some((item) => item.title.toLowerCase().includes(q))
    );
  }

  // Latest 10 orders
  const recentOrders = filteredOrders.slice(0, 10).map((o) => {
    const firstItem = o.items[0] || { title: "Product", quantity: 1, unitPrice: o.total };
    const matchingProduct = products.find(
      (p) => p.title.toLowerCase() === firstItem.title.toLowerCase()
    );
    return {
      id: o.id,
      productTitle: firstItem.title,
      quantity: firstItem.quantity,
      stockLeft: matchingProduct ? matchingProduct.quantity : 0,
      customerName: o.customerName,
      paymentStatus: o.paymentStatus,
      fulfilmentStatus: o.fulfilmentStatus,
      total: o.total,
      date: new Date(o.createdAt).toLocaleDateString(),
    };
  });

  return {
    sellerId: seller.id,
    sellerName: seller.name,
    sellerStatus: seller.sellerStatus,
    stats: {
      needsVerificationCount,
      awaitingPaymentCount,
      inProgressCount,
      lowOrOutOfStockCount,
      lowStockCount,
      outOfStockCount,
    },
    recentOrders,
    hasProducts: products.length > 0,
  };
}
