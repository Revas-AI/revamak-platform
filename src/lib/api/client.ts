// Base API client for Pipeline Service

import type { ApiError } from "./types";

const PIPELINE_API_BASE = process.env.NEXT_PUBLIC_PIPELINE_API_URL || "https://api.revamak.dev/pipeline";

export class ApiClientError extends Error {
  status: number;
  details?: Record<string, unknown>;

  constructor(message: string, status: number, details?: Record<string, unknown>) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: Record<string, unknown> | FormData;
  params?: Record<string, string | number | boolean | undefined>;
}

function buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
  const url = new URL(`${PIPELINE_API_BASE}${path}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
}

function getAuthHeaders(): Record<string, string> {
  // Get auth token from cookie or localStorage
  // This should be coordinated with your auth implementation
  const token = typeof window !== "undefined"
    ? localStorage.getItem("rvk_access_token")
    : null;

  if (token) {
    return { Authorization: `Bearer ${token}` };
  }

  return {};
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorData: ApiError | null = null;

    try {
      errorData = await response.json();
    } catch {
      // Response body is not JSON
    }

    throw new ApiClientError(
      errorData?.message || `Request failed with status ${response.status}`,
      response.status,
      errorData?.details
    );
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, params, headers: customHeaders, ...fetchOptions } = options;

  const url = buildUrl(path, params);

  const headers: Record<string, string> = {
    ...getAuthHeaders(),
    ...customHeaders as Record<string, string>,
  };

  let requestBody: string | FormData | undefined;

  if (body) {
    if (body instanceof FormData) {
      requestBody = body;
    } else {
      headers["Content-Type"] = "application/json";
      requestBody = JSON.stringify(body);
    }
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
    body: requestBody,
    credentials: "include",
  });

  return handleResponse<T>(response);
}

// Type for query params - accepts any object with serializable values
type QueryParams = Record<string, string | number | boolean | undefined> | object;

// Convert typed params to record
function toQueryParams(params?: QueryParams): Record<string, string | number | boolean | undefined> | undefined {
  if (!params) return undefined;
  const result: Record<string, string | number | boolean | undefined> = {};
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean" || value === undefined) {
      result[key] = value;
    }
  }
  return result;
}

// Convenience methods
export const api = {
  get: <T>(path: string, params?: QueryParams) =>
    apiRequest<T>(path, { method: "GET", params: toQueryParams(params) }),

  post: <T>(path: string, body?: object, params?: QueryParams) =>
    apiRequest<T>(path, { method: "POST", body: body as Record<string, unknown>, params: toQueryParams(params) }),

  put: <T>(path: string, body?: object) =>
    apiRequest<T>(path, { method: "PUT", body: body as Record<string, unknown> }),

  patch: <T>(path: string, body?: object) =>
    apiRequest<T>(path, { method: "PATCH", body: body as Record<string, unknown> }),

  delete: <T>(path: string) =>
    apiRequest<T>(path, { method: "DELETE" }),
};

export default api;
