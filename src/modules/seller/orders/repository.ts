import "server-only";
import { sellerStore, getCurrentSeller } from "@/dev/fixtures/seller/store";
import { OrdersViewModel, OrderRowViewModel } from "./view-models";

export async function getOrdersData(
  sellerId: string = getCurrentSeller(),
  params: {
    tab?: string;
    q?: string;
    sort?: string;
    page?: string | number;
  } = {},
  _now: Date = new Date()
): Promise<OrdersViewModel> {
  const rawOrders = sellerStore.getOrders(sellerId);
  const tab = params.tab || "all";
  const q = (params.q || "").toLowerCase();
  const sort = params.sort || "newest";
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = 10;

  const mapped: OrderRowViewModel[] = rawOrders.map((o) => {
    const firstItem = o.items[0] || { title: "Item", quantity: 1, unitPrice: o.total };
    const moreItemsCount = Math.max(0, o.items.length - 1);

    return {
      id: o.id,
      customerName: o.customerName,
      customerPhone: o.customerPhone,
      deliveryOptionName: o.deliveryOptionName,
      location: o.location,
      total: o.total,
      fulfilmentStatus: o.fulfilmentStatus,
      paymentStatus: o.paymentStatus,
      createdAt: o.createdAt,
      itemsSummary: firstItem.title,
      moreItemsCount,
      paymentDetails: o.paymentDetails,
      rejectionReason: o.rejectionReason,
      auditLog: o.auditLog,
    };
  });

  // Calculate counts for tabs
  const allCount = mapped.length;
  const needsVerificationCount = mapped.filter((o) => o.paymentStatus === "submitted").length;
  const awaitingPaymentCount = mapped.filter((o) => o.paymentStatus === "awaiting_payment").length;
  const inProgressCount = mapped.filter((o) =>
    ["placed", "processing", "shipped"].includes(o.fulfilmentStatus)
  ).length;
  const deliveredCount = mapped.filter((o) => o.fulfilmentStatus === "delivered").length;
  const cancelledExpiredCount = mapped.filter((o) =>
    ["cancelled", "expired"].includes(o.fulfilmentStatus)
  ).length;
  const needsAttentionCount = mapped.filter((o) => o.paymentStatus === "rejected").length;

  // Filter by tab
  let filtered = mapped;
  if (tab === "needs_verification") {
    filtered = mapped.filter((o) => o.paymentStatus === "submitted");
  } else if (tab === "awaiting_payment") {
    filtered = mapped.filter((o) => o.paymentStatus === "awaiting_payment");
  } else if (tab === "in_progress") {
    filtered = mapped.filter((o) =>
      ["placed", "processing", "shipped"].includes(o.fulfilmentStatus)
    );
  } else if (tab === "delivered") {
    filtered = mapped.filter((o) => o.fulfilmentStatus === "delivered");
  } else if (tab === "cancelled_expired") {
    filtered = mapped.filter((o) => ["cancelled", "expired"].includes(o.fulfilmentStatus));
  } else if (tab === "needs_attention") {
    filtered = mapped.filter((o) => o.paymentStatus === "rejected");
  }

  // Filter by q
  if (q) {
    filtered = filtered.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.itemsSummary.toLowerCase().includes(q)
    );
  }

  // Sort
  filtered.sort((a, b) => {
    if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
    if (sort === "highest-total") return b.total - a.total;
    // Default newest
    return b.createdAt.localeCompare(a.createdAt);
  });

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return {
    sellerId,
    counts: {
      all: allCount,
      needsVerification: needsVerificationCount,
      awaitingPayment: awaitingPaymentCount,
      inProgress: inProgressCount,
      delivered: deliveredCount,
      cancelledExpired: cancelledExpiredCount,
      needsAttention: needsAttentionCount,
    },
    orders: paginated,
    currentTab: tab,
    page,
    totalPages,
  };
}
