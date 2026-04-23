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
  review?: Review;
  [key: string]: unknown;
};

export type Review = {
  id?: number;
  rating?: number;
  content?: string;
  saleId?: number;
  createdAt?: string;
};
