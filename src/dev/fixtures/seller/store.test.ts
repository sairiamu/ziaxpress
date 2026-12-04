import { describe, it, expect, beforeEach } from "vitest";
import { sellerStore, isValidOrderState } from "./store";

describe("Seller Fixture Store & Business Rules", () => {
  beforeEach(() => {
    sellerStore.setCurrentSellerId("seller-1");
    sellerStore.reset();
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

  it("ensures all fixture product names have <= 3 words, <= 24 chars, and no '(' or '#'", () => {
    const products = sellerStore.getProducts("seller-1");
    for (const p of products) {
      expect(p.title.length).toBeLessThanOrEqual(24);
      expect(p.title).not.toContain("(");
      expect(p.title).not.toContain("#");
      const words = p.title.trim().split(/\s+/);
      expect(words.length).toBeLessThanOrEqual(3);
    }
  });

  it("validates that all orders in the fixture obey isValidOrderState", () => {
    const orders = sellerStore.getOrders("seller-1");
    for (const o of orders) {
      const valid = isValidOrderState(o.fulfilmentStatus, o.paymentStatus);
      if (!valid) {
        console.error(
          `FAILED ORDER: id=${o.id}, fulfilment=${o.fulfilmentStatus}, payment=${o.paymentStatus}`
        );
      }
      expect(valid).toBe(true);
    }
  });

  it("duplicates product correctly with prefill mapping (status draft, title suffix)", () => {
    const products = sellerStore.getProducts("seller-1");
    const source = products[0]!;
    const duplicate = sellerStore.duplicateProductStub("seller-1", source.id, " (copy)");

    expect(duplicate).toBeDefined();
    expect(duplicate?.title).toBe(`${source.title} (copy)`);
    expect(duplicate?.status).toBe("draft");
    expect(duplicate?.expiresAt).toBeNull();
    expect(duplicate?.price).toBe(source.price);
    expect(duplicate?.brand).toBe(source.brand);
  });

  it("soft deletes product and filters it out from getProducts", () => {
    const products = sellerStore.getProducts("seller-1");
    const target = products[0]!;
    const initialCount = products.length;

    const success = sellerStore.deleteProductStub("seller-1", target.id);
    expect(success).toBe(true);

    const afterDelete = sellerStore.getProducts("seller-1");
    expect(afterDelete.length).toBe(initialCount - 1);
    expect(afterDelete.find((p) => p.id === target.id)).toBeUndefined();
  });
});
