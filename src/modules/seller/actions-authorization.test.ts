import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireSeller: vi.fn(),
  requireFixtureSeller: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next-intl/server", () => ({ getLocale: vi.fn(async () => "en") }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/server/auth/guards", () => ({ requireSeller: mocks.requireSeller }));
vi.mock("@/lib/auth", () => ({ requireFixtureSeller: mocks.requireFixtureSeller }));
vi.mock("@/dev/fixtures/seller/store", () => ({
  getFixtureSeller: vi.fn(() => "fixture-seller"),
  sellerStore: new Proxy({}, { get: () => vi.fn() }),
}));

import { savePaymentInstructionsAction } from "./payments/actions";
import {
  adjustStockAction,
  createProductStub,
  deleteProductStubAction,
  markStockAlertReadAction,
  publishProductAction,
  renewProductAction,
  renewProductStubAction,
  unpublishProductAction,
  updateProductStubAction,
} from "./products/actions";
import { verifyPaymentAction } from "./orders/actions";
import {
  updateContactSettingsAction,
  updatePreferencesSettingsAction,
  updateStoreProfileSettingsAction,
} from "./settings/actions";
import {
  addDeliveryOptionAction,
  deleteDeliveryAction,
  toggleDeliveryAction,
} from "./shipping/actions";

const emptyFormData = () => new FormData();
const sellerActions: Array<[string, () => Promise<unknown>]> = [
  ["verifyPaymentAction", () => verifyPaymentAction(emptyFormData())],
  ["publishProductAction", () => publishProductAction(emptyFormData())],
  ["unpublishProductAction", () => unpublishProductAction(emptyFormData())],
  ["renewProductAction", () => renewProductAction(emptyFormData())],
  ["createProductStub", () => createProductStub({ title: "item", imageCount: 0, isDraft: true })],
  ["updateProductStubAction", () => updateProductStubAction("product-1", { title: "item" })],
  ["deleteProductStubAction", () => deleteProductStubAction("product-1")],
  ["renewProductStubAction", () => renewProductStubAction("product-1")],
  [
    "adjustStockAction",
    () => adjustStockAction({ productId: "p-1", quantity: 1, mode: "add", reason: "test" }),
  ],
  ["markStockAlertReadAction", () => markStockAlertReadAction("all")],
  ["toggleDeliveryAction", () => toggleDeliveryAction(emptyFormData())],
  ["deleteDeliveryAction", () => deleteDeliveryAction(emptyFormData())],
  ["addDeliveryOptionAction", () => addDeliveryOptionAction(emptyFormData())],
  ["updateStoreProfileSettingsAction", () => updateStoreProfileSettingsAction(emptyFormData())],
  ["updateContactSettingsAction", () => updateContactSettingsAction(emptyFormData())],
  ["updatePreferencesSettingsAction", () => updatePreferencesSettingsAction(emptyFormData())],
  ["savePaymentInstructionsAction", () => savePaymentInstructionsAction(emptyFormData())],
];

describe("seller server action authorization boundaries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireSeller.mockResolvedValue({ id: "user-1" });
    mocks.requireFixtureSeller.mockReturnValue("fixture-seller");
  });

  it.each(sellerActions)(
    "%s stops before fixture access for anonymous users",
    async (_, action) => {
      mocks.requireSeller.mockRejectedValue(new Error("REDIRECT:/en/login"));

      await expect(action()).rejects.toThrow("REDIRECT:/en/login");
      expect(mocks.requireSeller).toHaveBeenCalledWith("en");
      expect(mocks.requireFixtureSeller).not.toHaveBeenCalled();
    }
  );

  it.each(sellerActions)("%s stops before fixture access for non-sellers", async (_, action) => {
    mocks.requireSeller.mockRejectedValue(new Error("REDIRECT:/en/account"));

    await expect(action()).rejects.toThrow("REDIRECT:/en/account");
    expect(mocks.requireSeller).toHaveBeenCalledWith("en");
    expect(mocks.requireFixtureSeller).not.toHaveBeenCalled();
  });
});
