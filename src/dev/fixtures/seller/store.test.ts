import { describe, it, expect, beforeEach } from "vitest";
import { sellerStore } from "./store";

describe("Seller Fixture Store & Business Rules", () => {
  beforeEach(() => {
    sellerStore.setCurrentSellerId("seller-1");
  });

  it("enforces strict seller isolation between seller-1 and seller-2", () => {
    const productsS1 = sellerStore.getProducts("seller-1");
    const productsS2 = sellerStore.getProducts("seller-2");

    expect(productsS1.length).toBeGreaterThan(0);
    expect(productsS2.length).toBeGreaterThan(0);

    for (const p of productsS1) {
      expect(p.sellerId).toBe("seller-1");
    }
    for (const p of productsS2) {
      expect(p.sellerId).toBe("seller-2");
    }

    const ordersS1 = sellerStore.getOrders("seller-1");
    const ordersS2 = sellerStore.getOrders("seller-2");

    for (const o of ordersS1) {
      expect(o.sellerId).toBe("seller-1");
    }
    for (const o of ordersS2) {
      expect(o.sellerId).toBe("seller-2");
    }
  });

  it("blocks publishing when sellerStatus is not approved", () => {
    sellerStore.setSellerStatus("seller-1", "pending_review");
    const products = sellerStore.getProducts("seller-1");
    const draftProduct = products.find((p) => p.status === "draft");

    if (draftProduct) {
      expect(() => {
        sellerStore.publishProduct("seller-1", draftProduct.id);
      }).toThrowError(/Publishing is blocked/i);
    }

    sellerStore.setSellerStatus("seller-1", "approved");
  });

  it("renews a product via POST action to set expires_at = now + 90 days", () => {
    const products = sellerStore.getProducts("seller-1");
    const product = products[0]!;

    const beforeRenew = Date.now();
    sellerStore.renewProduct("seller-1", product.id);
    const afterRenew = Date.now();

    const newExpiresTime = new Date(product.expiresAt!).getTime();
    const expectedMin = beforeRenew + 90 * 86400000;
    const expectedMax = afterRenew + 90 * 86400000;

    expect(newExpiresTime).toBeGreaterThanOrEqual(expectedMin - 1000);
    expect(newExpiresTime).toBeLessThanOrEqual(expectedMax + 1000);
  });

  it("enforces allowed payment status transitions (submitted -> confirmed | rejected) and rejects illegal transitions", () => {
    const orders = sellerStore.getOrders("seller-1");
    const submittedOrder = orders.find((o) => o.paymentStatus === "submitted") || orders[0]!;
    submittedOrder.paymentStatus = "submitted";

    submittedOrder.paymentStatus = "awaiting_payment";
    expect(() => {
      sellerStore.verifyPayment("seller-1", submittedOrder.id, "confirm");
    }).toThrowError(/Illegal payment transition/i);

    submittedOrder.paymentStatus = "submitted";
    const res = sellerStore.verifyPayment("seller-1", submittedOrder.id, "confirm");
    expect(res).toBe(true);
    expect(submittedOrder.paymentStatus).toBe("confirmed");
    expect(submittedOrder.auditLog.length).toBeGreaterThan(0);
  });
});
