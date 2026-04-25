export type SaleRequest = {
  productId?: number;
  quantity?: number;
  customerId?: number;
};

export type Sale = {
  id?: number;
  productId?: number;
  productName?: string;
  processedBy?: string;
  customerId?: number;
  customerName?: string;
  totalAmount?: number;
  createdAt?: string;
  hasReview?: boolean;
  reviewContent?: string;
  reviewRating?: number;
  reviewCreatedAt?: string;
  reviewToken?: string;
  category?: string;
  [key: string]: unknown;
};

export type Review = {
  id?: number;
  rating?: number;
  content?: string;
  saleId?: number;
  createdAt?: string;
};

export type PagedResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type DayStat = {
  date: string;
  total: number;
};

export type SalesStats = {
  totalSales: number;
  totalAmount: number;
  avgAmount: number;
  last7Days: DayStat[];
};

export type Sentiment = {
  id: string;
  saleId: number;
  productId: number;
  sentiment: "positive" | "negative" | "neutral";
  confidence: number;
  model: string;
  rawText?: string;
};

export type Product = {
  id: number;
  name: string;
  category: string;
  pricePerUnit: number;
  stock: number;
};
