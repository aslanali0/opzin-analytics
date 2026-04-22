export type SaleRequest = {
  productId?: number;
  quantity?: number;
  customerId?: number;
};

export type Sale = {
  id?: number;
  productName?: string;
  processedBy?: string;
  customerId?: number;
  customerName?: string;
  totalAmount?: number;
  createdAt?: string;
  [key: string]: unknown;
};
