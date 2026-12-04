import { describe, it, expect } from "vitest";
import { getInventoryStatus } from "./stock";

describe("Inventory Status Derivation", () => {
  it("returns out_of_stock when stock is 0", () => {
    expect(getInventoryStatus(0)).toBe("out_of_stock");
  });

  it("returns low_stock when stock is between 1 and threshold (5)", () => {
    expect(getInventoryStatus(1)).toBe("low_stock");
    expect(getInventoryStatus(3)).toBe("low_stock");
    expect(getInventoryStatus(5)).toBe("low_stock");
  });

  it("returns in_stock when stock is greater than threshold (>5)", () => {
    expect(getInventoryStatus(6)).toBe("in_stock");
    expect(getInventoryStatus(15)).toBe("in_stock");
  });
});
