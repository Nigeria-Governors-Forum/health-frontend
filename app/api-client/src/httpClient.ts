import { Endpoints } from "./endpoints";

export function getApiUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) {
    throw new Error(
      "NEXT_PUBLIC_API_URL is not configured in environment variables."
    );
  }
  return raw.replace(/\/+$/, "");
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {}
): Promise<T> {
  const apiUrl = getApiUrl();
  let finalHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers,
  };

  const isPublicAuthPath =
    path === Endpoints.auth.login || path === Endpoints.auth.officialLogin;

  if (!isPublicAuthPath && typeof window !== "undefined") {
    const token =
      sessionStorage.getItem("token") || localStorage.getItem("token");
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${apiUrl}${path}`, {
    method,
    headers: finalHeaders,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`API error ${res.status}: ${errorText}`);
  }

  return res.json();
}

export const httpClient = {
  get: <T>(path: string, headers?: Record<string, string>) =>
    request<T>("GET", path, undefined, headers),

  getBlob: async (
    path: string,
    headers: Record<string, string> = {},
  ): Promise<{ blob: Blob; contentType: string }> => {
    const apiUrl = getApiUrl();
    const finalHeaders: Record<string, string> = { ...headers };
    if (typeof window !== "undefined") {
      const token =
        sessionStorage.getItem("token") || localStorage.getItem("token");
      if (token) {
        finalHeaders.Authorization = `Bearer ${token}`;
      }
    }
    const res = await fetch(`${apiUrl}${path}`, {
      method: "GET",
      headers: finalHeaders,
    });
    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`API error ${res.status}: ${errorText}`);
    }
    const blob = await res.blob();
    const contentType =
      res.headers.get("content-type") || blob.type || "application/octet-stream";
    return { blob, contentType };
  },

  post: <T>(path: string, body: unknown, headers?: Record<string, string>) =>
    request<T>("POST", path, body, headers),

  postForm: async <T>(
    path: string,
    body: FormData,
    headers: Record<string, string> = {},
  ): Promise<T> => {
    const apiUrl = getApiUrl();
    const finalHeaders: Record<string, string> = { ...headers };
    if (typeof window !== "undefined") {
      const token =
        sessionStorage.getItem("token") || localStorage.getItem("token");
      if (token) {
        finalHeaders.Authorization = `Bearer ${token}`;
      }
    }
    const res = await fetch(`${apiUrl}${path}`, {
      method: "POST",
      headers: finalHeaders,
      body,
    });
    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`API error ${res.status}: ${errorText}`);
    }
    return res.json();
  },

  put: <T>(path: string, body: unknown, headers?: Record<string, string>) =>
    request<T>("PUT", path, body, headers),

  patch: <T>(path: string, body: unknown, headers?: Record<string, string>) =>
    request<T>("PATCH", path, body, headers),

  delete: <T>(path: string, headers?: Record<string, string>) =>
    request<T>("DELETE", path, undefined, headers),
};
