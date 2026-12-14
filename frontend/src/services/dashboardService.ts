import {
  createGatewayResource,
  readGatewayResource,
  updateGatewayResource,
} from "@/services/apiClient";
import { ApiResponse } from "@/types/api";
import { UserResponse } from "@/types/auth";
import {
  CreateInventoryRequest,
  InventoryDashboardSummaryResponse,
  InventoryResponse,
  OrderDashboardSummaryResponse,
  OrderResponse,
  OrderStatus,
  PagedResponse,
  UpdateOrderStatusRequest,
  UpdateStockRequest,
  UserDashboardSummaryResponse,
} from "@/types/dashboard";

export const readOrderDashboardSummary = async (
  authToken: string,
): Promise<ApiResponse<OrderDashboardSummaryResponse>> => {
  return readGatewayResource<OrderDashboardSummaryResponse>(
    "/api/v1/orders/dashboard/summary",
    authToken,
  );
};

export const readAllOrders = async (authToken: string): Promise<ApiResponse<OrderResponse[]>> => {
  return readGatewayResource<OrderResponse[]>("/api/v1/orders", authToken);
};

export const readPagedOrders = async (
  authToken: string,
  page: number = 0,
  size: number = 10,
  status?: OrderStatus | "ALL",
  query?: string,
): Promise<ApiResponse<PagedResponse<OrderResponse>>> => {
  const params: Record<string, string | number> = { page, size };
  if (status && status !== "ALL") {
    params.status = status;
  }
  if (query && query.trim().length > 0) {
    params.query = query.trim();
  }
  return readGatewayResource<PagedResponse<OrderResponse>>(
    "/api/v1/orders/paged",
    authToken,
    params,
  );
};

export const updateOrderStatus = async (
  orderId: string,
  payload: UpdateOrderStatusRequest,
  authToken: string,
): Promise<ApiResponse<OrderResponse>> => {
  return updateGatewayResource<UpdateOrderStatusRequest, OrderResponse>(
    `/api/v1/orders/${orderId}/status`,
    payload,
    authToken,
    "Update order status",
  );
};

export const readInventoryDashboardSummary = async (
  authToken: string,
): Promise<ApiResponse<InventoryDashboardSummaryResponse>> => {
  return readGatewayResource<InventoryDashboardSummaryResponse>(
    "/api/v1/inventories/dashboard/summary",
    authToken,
  );
};

export const readAllInventories = async (
  authToken: string,
): Promise<ApiResponse<InventoryResponse[]>> => {
  return readGatewayResource<InventoryResponse[]>("/api/v1/inventories", authToken);
};

export const createInventoryRecord = async (
  payload: CreateInventoryRequest,
  authToken: string,
): Promise<ApiResponse<InventoryResponse>> => {
  return createGatewayResource<CreateInventoryRequest, InventoryResponse>(
    "/api/v1/inventories",
    payload,
    authToken,
    "Create inventory record",
  );
};

export const updateInventoryStock = async (
  inventoryId: string,
  payload: UpdateStockRequest,
  authToken: string,
): Promise<ApiResponse<InventoryResponse>> => {
  return updateGatewayResource<UpdateStockRequest, InventoryResponse>(
    `/api/v1/inventories/${inventoryId}`,
    payload,
    authToken,
    "Update inventory stock",
  );
};

export const readAllUsers = async (authToken: string): Promise<ApiResponse<UserResponse[]>> => {
  return readGatewayResource<UserResponse[]>("/api/v1/users", authToken);
};

export const readUserDashboardSummary = async (
  authToken: string,
): Promise<ApiResponse<UserDashboardSummaryResponse>> => {
  return readGatewayResource<UserDashboardSummaryResponse>(
    "/api/v1/users/dashboard/summary",
    authToken,
  );
};
