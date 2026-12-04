import { LIMITS } from "@/config/limits";

export type InventoryStatus = "out_of_stock" | "low_stock" | "in_stock";

export function getInventoryStatus(stock: number): InventoryStatus {
  if (stock === 0) {
    return "out_of_stock";
  }
  if (stock > 0 && stock <= LIMITS.lowStockThreshold) {
    return "low_stock";
  }
  return "in_stock";
}
