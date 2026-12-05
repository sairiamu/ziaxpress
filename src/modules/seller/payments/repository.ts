import "server-only";
import { sellerStore } from "@/dev/fixtures/seller/store";
import { requireFixtureSeller } from "@/lib/auth";
import { PaymentsViewModel, PaymentRowViewModel } from "./view-models";

export async function getPaymentsData(
  devSellerStatus?: string,
  params: {
    tab?: string;
    q?: string;
    sort?: string;
    page?: string | number;
  } = {}
): Promise<PaymentsViewModel> {
  const sellerId = requireFixtureSeller(devSellerStatus);
  const rawOrders = sellerStore.getOrders(sellerId);
  const instructions = sellerStore.getPaymentInstructions(sellerId);

  const tab = params.tab || "to_verify";
  const q = (params.q || "").toLowerCase();
  const sort = params.sort || (tab === "to_verify" ? "oldest" : "newest");
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = 10;

  const mapped: PaymentRowViewModel[] = rawOrders.map((o) => ({
    id: o.id,
    customerName: o.customerName,
    payerPhone: o.paymentDetails?.payerPhone,
    network: o.paymentDetails?.network,
    reference: o.paymentDetails?.reference,
    amount: o.total,
    createdAt: o.createdAt,
    paymentStatus: o.paymentStatus,
    fulfilmentStatus: o.fulfilmentStatus,
    rejectionReason: o.rejectionReason,
    auditLog: o.auditLog,
  }));

  const toVerifyCount = mapped.filter((p) => p.paymentStatus === "submitted").length;
  const verifiedCount = mapped.filter((p) => p.paymentStatus === "confirmed").length;
  const rejectedCount = mapped.filter((p) => p.paymentStatus === "rejected").length;
  const instructionsCount = instructions.mobileMoney.length + instructions.bankTransfer.length;

  let filtered = mapped;
  if (tab === "to_verify") {
    filtered = mapped.filter((p) => p.paymentStatus === "submitted");
  } else if (tab === "verified") {
    filtered = mapped.filter((p) => p.paymentStatus === "confirmed");
  } else if (tab === "rejected") {
    filtered = mapped.filter((p) => p.paymentStatus === "rejected");
  } else if (tab === "instructions") {
    filtered = [];
  }

  if (q && tab !== "instructions") {
    filtered = filtered.filter(
      (p) =>
        p.id.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        (p.payerPhone && p.payerPhone.toLowerCase().includes(q)) ||
        (p.reference && p.reference.toLowerCase().includes(q))
    );
  }

  filtered.sort((a, b) => {
    if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
    if (sort === "highest-amount") return b.amount - a.amount;
    return b.createdAt.localeCompare(a.createdAt);
  });

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return {
    sellerId,
    currentTab: tab,
    counts: {
      toVerify: toVerifyCount,
      verified: verifiedCount,
      rejected: rejectedCount,
      instructions: instructionsCount,
    },
    payments: paginated,
    instructions,
    page,
    totalPages,
  };
}
