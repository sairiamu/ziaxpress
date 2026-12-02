/**
 * @source docs/SPECS/12_MEDIA.md, 03_STORES.md, 05_CART_AND_CHECKOUT.md, 07_PAYMENTS_MANUAL.md
 * @status PROPOSED / AGREED
 */
export const LIMITS = {
  productImagesMax: 8,
  imageMaxSizeBytes: 5 * 1024 * 1024, // 5 MB
  allowedImageTypes: ["image/jpeg", "image/png", "image/webp"],
  cartLineQuantityMax: 99,
  paymentResubmissionMax: 3,
  orderExpiryHours: 24,
  slugMinLength: 3,
  slugMaxLength: 40,
} as const;
