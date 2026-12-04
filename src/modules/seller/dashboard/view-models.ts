import { SellerApplicationStatus, OrderStatus, PaymentStatus } from "@/config/statuses";

export type DashboardViewModel = {
  sellerId: string;
  sellerName: string;
  sellerStatus: SellerApplicationStatus;
  stats: {
    needsVerificationCount: number;
    awaitingPaymentCount: number;
    inProgressCount: number;
    lowOrOutOfStockCount: number;
    lowStockCount: number;
    outOfStockCount: number;
  };
  recentOrders: {
    id: string;
    productTitle: string;
    quantity: number;
    stockLeft: number;
    customerName: string;
    paymentStatus: PaymentStatus;
    fulfilmentStatus: OrderStatus;
    total: number;
    date: string;
  }[];
  hasProducts: boolean;
};
