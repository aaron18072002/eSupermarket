import { readGatewayResource } from "@/services/apiClient";
import { ApiResponse } from "@/types/api";
import {
  BrandResponse,
  CategoryResponse,
  ProductGroupResponse,
  ProductResponse,
  SupplierResponse,
  TagResponse,
} from "@/types/catalog";

export const readProducts = async (): Promise<ApiResponse<ProductResponse[]>> => {
  return readGatewayResource<ProductResponse[]>("/api/v1/products");
};

export const readProductById = async (productId: string): Promise<ApiResponse<ProductResponse>> => {
  return readGatewayResource<ProductResponse>(`/api/v1/products/${productId}`);
};

export const readProductsByCategory = async (
  categoryId: string,
): Promise<ApiResponse<ProductResponse[]>> => {
  return readGatewayResource<ProductResponse[]>(`/api/v1/products/category/${categoryId}`);
};

export const searchProducts = async (query: string): Promise<ApiResponse<ProductResponse[]>> => {
  return readGatewayResource<ProductResponse[]>("/api/v1/products/search", undefined, {
    query: query.trim(),
  });
};

export const readCategories = async (): Promise<ApiResponse<CategoryResponse[]>> => {
  return readGatewayResource<CategoryResponse[]>("/api/v1/categories");
};

export const readBrands = async (): Promise<ApiResponse<BrandResponse[]>> => {
  return readGatewayResource<BrandResponse[]>("/api/v1/brands");
};

export const readTags = async (): Promise<ApiResponse<TagResponse[]>> => {
  return readGatewayResource<TagResponse[]>("/api/v1/tags");
};

export const readProductGroups = async (): Promise<ApiResponse<ProductGroupResponse[]>> => {
  return readGatewayResource<ProductGroupResponse[]>("/api/v1/product-groups");
};

export const readSuppliers = async (): Promise<ApiResponse<SupplierResponse[]>> => {
  return readGatewayResource<SupplierResponse[]>("/api/v1/suppliers");
};
