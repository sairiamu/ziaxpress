/**
 * Fixture categories and seller approval flag for dev and test use.
 * Per D-048, fixtures live only under src/dev.
 */
export type CategoryItem = {
  id: string;
  nameEn: string;
  nameSw: string;
};

export const CATEGORIES: CategoryItem[] = [
  { id: "textiles", nameEn: "Fabric & Textiles", nameSw: "Vitambaa na Nguo" },
  { id: "crafts", nameEn: "Crafts & Decor", nameSw: "Vifaa vya Mikono na Mapambo" },
  { id: "jewelry", nameEn: "Jewelry & Gems", nameSw: "Vito na Mapambo ya Thamani" },
  { id: "food", nameEn: "Food & Drink", nameSw: "Chakula na Vinywaji" },
  { id: "apparel", nameEn: "Apparel & Footwear", nameSw: "Mavazi na Viatu" },
  { id: "spices", nameEn: "Spices & Herbs", nameSw: "Viungo na Mimea" },
  { id: "art", nameEn: "Art & Paintings", nameSw: "Sanaa na Michoro" },
  { id: "beauty", nameEn: "Beauty & Wellness", nameSw: "Urembo na Afya" },
  { id: "other", nameEn: "Other Products", nameSw: "Bidhaa Nyingine" },
];

export const SELLER_APPROVAL_FIXTURE = {
  sellerApproved: true, // Toggle to false to test unapproved seller state
};
