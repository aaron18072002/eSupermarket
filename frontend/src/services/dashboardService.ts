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
  UpdateStockRequest,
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
