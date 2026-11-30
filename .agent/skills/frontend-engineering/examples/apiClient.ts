import axios, { AxiosRequestConfig, AxiosResponse, Method } from "axios";
import { readAppConfig } from "./envConfig";

export interface ApiResponse<T> {
  timestamp?: string;
  status: number;
  message: string;
  data: T | null;
}

export interface AuthSessionData {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: unknown;
}

const networkErrorMessage =
  "Unable to connect to the server. Please check that the API Gateway is running.";

export const convertApiResponse = <T>(
  httpResponse: AxiosResponse<unknown>,
  actionLabel: string = "Request",
): ApiResponse<T> => {
  const fallbackMessage = `${actionLabel} failed with HTTP status ${httpResponse.status}.`;
  let payload: unknown = httpResponse.data;

  if (typeof payload === "string") {
    const trimmed = payload.trim();
    if (trimmed.length === 0) {
      return { status: httpResponse.status, message: fallbackMessage, data: null };
    }
    try {
      payload = JSON.parse(trimmed) as unknown;
    } catch {
      return { status: httpResponse.status, message: fallbackMessage, data: null };
    }
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { status: httpResponse.status, message: fallbackMessage, data: null };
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

const sendGatewayRequest = async <TBody, TData>(
  method: Method,
  path: string,
  payload?: TBody,
  bearerToken?: string,
  queryParams?: Record<string, string | number>,
): Promise<ApiResponse<TData>> => {
  const { apiGatewayUrl } = readAppConfig();
  const targetUrl = `${apiGatewayUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  const config: AxiosRequestConfig<TBody> = {
    method,
    url: targetUrl,
    headers,
    params: queryParams,
    data: payload,
    validateStatus: () => true,
  };

  try {
    const response = await axios.request<unknown>(config);
    return convertApiResponse<TData>(response);
  } catch {
    return { status: 503, message: networkErrorMessage, data: null };
  }
};

export const readResource = async <T>(
  path: string,
  bearerToken?: string,
  queryParams?: Record<string, string | number>,
): Promise<ApiResponse<T>> => {
  return sendGatewayRequest<undefined, T>("GET", path, undefined, bearerToken, queryParams);
};

export const createResource = async <TInput, TOutput>(
  path: string,
  payload: TInput,
  bearerToken?: string,
): Promise<ApiResponse<TOutput>> => {
  return sendGatewayRequest<TInput, TOutput>("POST", path, payload, bearerToken);
};

export const updateResource = async <TInput, TOutput>(
  path: string,
  payload: TInput,
  bearerToken?: string,
): Promise<ApiResponse<TOutput>> => {
  return sendGatewayRequest<TInput, TOutput>("PUT", path, payload, bearerToken);
};

export const deleteResource = async <TOutput>(
  path: string,
  bearerToken?: string,
): Promise<ApiResponse<TOutput>> => {
  return sendGatewayRequest<undefined, TOutput>("DELETE", path, undefined, bearerToken);
};

export const storeAuthTokens = (authData: AuthSessionData): void => {
  if (typeof window === "undefined") {
    return;
  }
  localStorage.setItem("accessToken", authData.accessToken);
  localStorage.setItem("refreshToken", authData.refreshToken);
  localStorage.setItem("tokenType", authData.tokenType);
  localStorage.setItem("userProfile", JSON.stringify(authData.user));
};

export const readAuthToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem("accessToken");
};

export const deleteAuthTokens = (): void => {
  if (typeof window === "undefined") {
    return;
  }
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("tokenType");
  localStorage.removeItem("userProfile");
};
