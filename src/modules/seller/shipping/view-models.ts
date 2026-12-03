export type DeliveryOptionViewModel = {
  id: string;
  name: string;
  contactPhone?: string;
  places: string[];
  price: number;
  active: boolean;
};

export type ShippingViewModel = {
  sellerId: string;
  options: DeliveryOptionViewModel[];
  summary: {
    totalOptions: number;
    activeOptions: number;
    regionsCovered: number;
  };
  regions: string[];
};
