import { env } from "@/config/env";
import { ApiError } from "@/lib/api-error";

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const response = await fetch(`${env.apiBaseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new ApiError(
      response.statusText || "Request Failed",
      response.status,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}
type JsonMethod = "PUT" | "POST" | "PATCH";

function requestWithBody<T, B>(
  method: JsonMethod,
  endpoint: string,
  body: B,
  options?: RequestInit,
): Promise<T> {
  const headers = new Headers(options?.headers);
  headers.set("Content-Type", "application/json");
  return request<T>(endpoint, {
    ...options,
    method,
    headers,
    body: JSON.stringify(body),
  });
}

function get<T>(endpoint: string, options?: RequestInit): Promise<T> {
  return request<T>(endpoint, { ...options, method: "GET" });
}

function post<T, B = unknown>(
  endpoint: string,
  body: B,
  options?: RequestInit,
): Promise<T> {
  return requestWithBody<T, B>("POST", endpoint, body, options);
}

function put<T, B = unknown>(
  endpoint: string,
  body: B,
  options?: RequestInit,
): Promise<T> {
  return requestWithBody<T, B>("PUT", endpoint, body, options);
}

function patch<T, B = unknown>(
  endpoint: string,
  body: B,
  options?: RequestInit,
): Promise<T> {
  return requestWithBody<T, B>("PATCH", endpoint, body, options);
}

function remove<T>(endpoint: string, options?: RequestInit): Promise<T> {
  return request<T>(endpoint, { ...options, method: "DELETE" });
}

export const apiClient = { request, get, post, put, patch, remove };
