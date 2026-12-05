import "server-only";
import { sellerStore, getFixtureSeller, SEED_REGIONS } from "@/dev/fixtures/seller/store";
import { ShippingViewModel, DeliveryOptionViewModel } from "./view-models";

export async function getShippingData(
  sellerId: string = getFixtureSeller()
): Promise<ShippingViewModel> {
  const options = sellerStore.getDeliveryOptions(sellerId);

  const mappedOptions: DeliveryOptionViewModel[] = options.map((o) => ({
    id: o.id,
    name: o.name,
    contactPhone: o.contactPhone,
    places: o.places,
    price: o.price,
    active: o.active,
  }));

  const activeOptionsCount = mappedOptions.filter((o) => o.active).length;
  const coveredRegionsSet = new Set<string>();
  mappedOptions.forEach((o) => {
    if (o.active) {
      o.places.forEach((p) => coveredRegionsSet.add(p));
    }
  });

  return {
    sellerId,
    options: mappedOptions,
    summary: {
      totalOptions: mappedOptions.length,
      activeOptions: activeOptionsCount,
      regionsCovered: coveredRegionsSet.size,
    },
    regions: SEED_REGIONS,
  };
}
