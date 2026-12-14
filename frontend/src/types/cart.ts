import { PaymentMethod } from "@/types/dashboard";

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  brandName: string | null;
  packageSpec: string | null;
  imageUrl: string;
  price: number;
  quantity: number;
}

export interface CreateOrderItemPayload {
  productId: string;
  productName: string;
  productSku: string;
  productImageUrl: string | null;
  unitPrice: number;
  quantity: number;
}

export interface CreateOrderPayload {
  userId: string | null;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
  notes: string | null;
  items: CreateOrderItemPayload[];
}
