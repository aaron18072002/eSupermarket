import axios, { AxiosRequestConfig, AxiosResponse, Method } from "axios";
import { readAppConfig } from "@/config/envConfig";
import { ApiResponse } from "@/types/api";

const networkErrorMessage =
  "Unable to connect to the server. Please check that the API Gateway is running.";

/**
 * Converts an AxiosResponse into the uniform ApiResponse<T> envelope.
 */
export const convertApiResponse = <T>(
  httpResponse: AxiosResponse<unknown>,
  actionLabel: string = "Request",
): ApiResponse<T> => {
  const fallbackMessage = `${actionLabel} failed with HTTP status ${httpResponse.status}.`;
  let payload: unknown = httpResponse.data;

  if (typeof payload === "string") {
    const trimmed = payload.trim();
    if (trimmed.length === 0) {
      return {
        status: httpResponse.status,
        message: fallbackMessage,
        data: null,
      };
    }
    try {
      payload = JSON.parse(trimmed) as unknown;
    } catch {
      return {
        status: httpResponse.status,
        message: fallbackMessage,
        data: null,
      };
    }
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      status: httpResponse.status,
      message: fallbackMessage,
      data: null,
    };
  }

  const envelope = payload as Partial<ApiResponse<T>>;
  const messageText =
    typeof envelope.message === "string" && envelope.message.trim().length > 0
      ? envelope.message
      : fallbackMessage;

  return {
    timestamp: envelope.timestamp,
    status: typeof envelope.status === "number" ? envelope.status : httpResponse.status,
    message: messageText,
    data: envelope.data ?? null,
  };
};

const buildGatewayUrl = (path: string): string => {
  const { apiGatewayUrl } = readAppConfig();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${apiGatewayUrl}${normalizedPath}`;
};

const buildRequestHeaders = (authToken?: string): Record<string, string> => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (authToken && authToken.trim().length > 0) {
    headers.Authorization = `Bearer ${authToken.trim()}`;
  }
  return headers;
};

const sendGatewayRequest = async <TBody, TData>(
  method: Method,
  path: string,
  payload?: TBody,
  authToken?: string,
  queryParams?: Record<string, string | number>,
  actionLabel: string = "Request",
): Promise<ApiResponse<TData>> => {
  const targetUrl = buildGatewayUrl(path);
  const config: AxiosRequestConfig<TBody> = {
    method,
    url: targetUrl,
    headers: buildRequestHeaders(authToken),
    params: queryParams,
    data: payload,
    validateStatus: () => true,
  };

  try {
    const httpResponse = await axios.request<unknown>(config);
    return convertApiResponse<TData>(httpResponse, actionLabel);
  } catch {
    return {
      status: 503,
      message: networkErrorMessage,
      data: null,
    };
  }
};

/**
 * Sends a GET request through the API Gateway on port 8080 and returns ApiResponse<T>.
 */
export const readGatewayResource = async <T>(
  path: string,
  authToken?: string,
  queryParams?: Record<string, string | number>,
): Promise<ApiResponse<T>> => {
  return sendGatewayRequest<undefined, T>("GET", path, undefined, authToken, queryParams);
};

/**
 * Sends a POST request through the API Gateway on port 8080 and returns ApiResponse<TData>.
 */
export const createGatewayResource = async <TBody, TData>(
  path: string,
  payload: TBody,
  authToken?: string,
  actionLabel: string = "Create request",
): Promise<ApiResponse<TData>> => {
  return sendGatewayRequest<TBody, TData>("POST", path, payload, authToken, undefined, actionLabel);
};

/**
 * Sends a PUT request through the API Gateway on port 8080 and returns ApiResponse<TData>.
 */
export const updateGatewayResource = async <TBody, TData>(
  path: string,
  payload: TBody,
  authToken?: string,
  actionLabel: string = "Update request",
): Promise<ApiResponse<TData>> => {
  return sendGatewayRequest<TBody, TData>("PUT", path, payload, authToken, undefined, actionLabel);
};

/**
 * Sends a DELETE request through the API Gateway on port 8080 and returns ApiResponse<TData>.
 */
export const deleteGatewayResource = async <TData = null>(
  path: string,
  authToken?: string,
  actionLabel: string = "Delete request",
): Promise<ApiResponse<TData>> => {
  return sendGatewayRequest<undefined, TData>(
    "DELETE",
    path,
    undefined,
    authToken,
    undefined,
    actionLabel,
  );
};
