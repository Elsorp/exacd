export type Currency = 'GHS' | 'USD';

export interface Product {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  archetype: 'RTW_BATCH' | 'BESPOKE_MTO' | 'LUXURY_SERIALIZED' | 'ACCESSORY_FOOTWEAR';
  basePriceGHS: string;
  basePriceUSD: string;
  wholesalePriceUSD?: string | null;
  moqWholesale?: number;
  variants: { id: string; sku: string; colorName: string; sizeLabel: string; stockOnHand: number }[];
  serializedUnits: { id: string; serialNumber: string; sizeLabel?: string | null; isSold: boolean }[];
}

export interface RawMaterial {
  id: string;
  code: string;
  name: string;
  unitOfMeasure: string;
  quantityOnHand: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  channel: string;
  status?: string;
  currency: Currency;
  customerId: string;
  totalAmount: string;
  amountPaid?: string;
  items: {
    id: string;
    archetype: string;
    quantity: number;
    productionJob?: { jobTicketCode: string; stage: string } | null;
  }[];
}

