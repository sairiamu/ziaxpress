import { describe, it, expect, beforeEach } from "vitest";
import { getInventoryStatus } from "./stock";
import { sellerStore } from "@/dev/fixtures/seller/store";

describe("Stock Rules & Adjustments", () => {
  beforeEach(() => {
    sellerStore.setCurrentSellerId("seller-1");
    sellerStore.reset();
  });

  it("derives inventory status correctly across boundaries (0, 1, 5, 6)", () => {
    expect(getInventoryStatus(0)).toBe("out_of_stock");
    expect(getInventoryStatus(1)).toBe("low_stock");
    expect(getInventoryStatus(5)).toBe("low_stock");
    expect(getInventoryStatus(6)).toBe("in_stock");
    expect(getInventoryStatus(100)).toBe("in_stock");
  });

  it("rejects stock removal below zero with validation error", () => {
    const products = sellerStore.getProducts("seller-1");
    const testProd = products[0]!;
    sellerStore.adjustStock("seller-1", testProd.id, 12, "set", "Setup", "seller-1");

    expect(() => {
      sellerStore.adjustStock("seller-1", testProd.id, 20, "remove", "Too much", "seller-1");
    }).toThrowError(/Cannot reduce stock below 0/i);
  });

  it("adds units, updates preview/resulting stock, and records movement in history", () => {
    const products = sellerStore.getProducts("seller-1");
    const testProd = products[0]!;
    sellerStore.adjustStock("seller-1", testProd.id, 12, "set", "Setup", "seller-1");

    const updated = sellerStore.adjustStock(
      "seller-1",
      testProd.id,
      5,
      "add",
      "Restock",
      "seller-1"
    );
    expect(updated.quantity).toBe(17);

    const movements = sellerStore.getStockMovements("seller-1", testProd.id);
    expect(movements.length).toBeGreaterThan(0);
    expect(movements[0]?.resultingStock).toBe(17);
    expect(movements[0]?.delta).toBe(5);
    expect(movements[0]?.reason).toBe("Restock");
  });

  it("creates exactly one stock alert when crossing into low or out of stock", () => {
    const products = sellerStore.getProducts("seller-1");
    const testProd = products[0]!;
    sellerStore.adjustStock("seller-1", testProd.id, 10, "set", "Setup", "seller-1");

    // Cross into low stock (set to 3)
    sellerStore.adjustStock("seller-1", testProd.id, 3, "set", "Low stock drop", "seller-1");
    const alertsAfterLow = sellerStore.getStockAlerts("seller-1");
    const lowAlert = alertsAfterLow.find(
      (a) => a.productId === testProd.id && a.type === "low_stock"
    );
    expect(lowAlert).toBeDefined();

    // Another adjustment within low stock (drop from 3 to 2) should NOT create duplicate unread low stock alert
    const unreadCountBefore = sellerStore.getStockAlerts("seller-1").filter((a) => !a.read).length;
    sellerStore.adjustStock("seller-1", testProd.id, 2, "set", "Drop further", "seller-1");
    const unreadCountAfter = sellerStore.getStockAlerts("seller-1").filter((a) => !a.read).length;
    expect(unreadCountAfter).toBe(unreadCountBefore);

    // Cross into out of stock (set to 0)
    sellerStore.adjustStock("seller-1", testProd.id, 0, "set", "Sell out", "seller-1");
    const alertsAfterOut = sellerStore.getStockAlerts("seller-1");
    const outAlert = alertsAfterOut.find(
      (a) => a.productId === testProd.id && a.type === "out_of_stock"
    );
    expect(outAlert).toBeDefined();
  });
});
