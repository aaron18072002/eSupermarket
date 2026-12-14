import { createGatewayResource, readGatewayResource } from "@/services/apiClient";
import { ApiResponse } from "@/types/api";
import { CreateOrderPayload } from "@/types/cart";
import { OrderResponse } from "@/types/dashboard";

/**
 * Submits a new customer order through the API Gateway on port 8080.
 */
export const createOrder = async (
  payload: CreateOrderPayload,
  authToken: string,
): Promise<ApiResponse<OrderResponse>> => {
  return createGatewayResource<CreateOrderPayload, OrderResponse>(
    "/api/v1/orders",
    payload,
    authToken,
    "Create order",
  );
};

/**
 * Reads order history for the specified authenticated customer ID.
 */
export const readOrdersByUserId = async (
  userId: string,
  authToken: string,
): Promise<ApiResponse<OrderResponse[]>> => {
  return readGatewayResource<OrderResponse[]>(`/api/v1/orders/user/${userId}`, authToken);
};
