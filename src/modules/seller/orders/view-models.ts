import { OrderStatus, PaymentStatus } from "@/config/statuses";

export type OrderRowViewModel = {
  id: string;
  customerName: string;
  customerPhone?: string;
  deliveryOptionName: string;
  location: string;
  total: number;
  fulfilmentStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  itemsSummary: string;
  moreItemsCount: number;
  paymentDetails?: {
    payerPhone: string;
    network: string;
    reference: string;
    screenshotUrl?: string;
  };
  rejectionReason?: string;
  auditLog: { timestamp: string; action: string; actor: string; details: string }[];
};

export type OrdersViewModel = {
  sellerId: string;
  counts: {
    all: number;
    needsVerification: number;
    awaitingPayment: number;
    inProgress: number;
    delivered: number;
    cancelledExpired: number;
    needsAttention: number;
  };
  orders: OrderRowViewModel[];
  currentTab: string;
  page: number;
  totalPages: number;
};
