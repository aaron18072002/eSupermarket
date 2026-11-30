export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentMethod = "COD" | "CASH";

export interface OrderItemResponse {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  productImageUrl: string | null;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface OrderResponse {
  id: string;
  orderCode: string;
  userId: string | null;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string;
  shippingAddress: string;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  notes: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemResponse[];
}

export interface OrderDashboardSummaryResponse {
  totalRevenue: number;
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  recentOrders: OrderResponse[];
}

export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export interface InventoryResponse {
  id: string;
  productId: string;
  productSku: string;
  productName: string;
  warehouseLocation: string | null;
  quantityAvailable: number;
  quantityReserved: number;
  safetyStockLevel: number;
  stockStatus: StockStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryDashboardSummaryResponse {
  totalTrackedItems: number;
  inStockCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  lowStockAlerts: InventoryResponse[];
}

export interface UpdateStockRequest {
  quantityAvailable: number;
  quantityReserved?: number;
  safetyStockLevel?: number;
  warehouseLocation?: string;
}

export interface CreateInventoryRequest {
  productId: string;
  productSku: string;
  productName: string;
  warehouseLocation?: string;
  quantityAvailable: number;
  safetyStockLevel?: number;
}
