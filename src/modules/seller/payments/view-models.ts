import { PaymentStatus, OrderStatus } from "@/config/statuses";
import { MobileMoneyInstruction, BankTransferInstruction } from "@/dev/fixtures/seller/store";

export type PaymentRowViewModel = {
  id: string;
  customerName: string;
  payerPhone?: string;
  network?: string;
  reference?: string;
  amount: number;
  createdAt: string;
  paymentStatus: PaymentStatus;
  fulfilmentStatus: OrderStatus;
  rejectionReason?: string;
  auditLog: { timestamp: string; action: string; actor: string; details: string }[];
};

export type PaymentsViewModel = {
  sellerId: string;
  currentTab: string;
  counts: {
    toVerify: number;
    verified: number;
    rejected: number;
    instructions: number;
  };
  payments: PaymentRowViewModel[];
  instructions: {
    mobileMoney: MobileMoneyInstruction[];
    bankTransfer: BankTransferInstruction[];
  };
  page: number;
  totalPages: number;
};
