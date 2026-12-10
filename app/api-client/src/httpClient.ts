export function getApiUrl(): string {
  if (typeof window !== "undefined") {
    return "/api/backend";
  }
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
  const finalHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers,
  };

  const res = await fetch(`${apiUrl}${path}`, {
    method,
    credentials: "include",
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
    const res = await fetch(`${apiUrl}${path}`, {
      method: "GET",
      credentials: "include",
      headers,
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
    const res = await fetch(`${apiUrl}${path}`, {
      method: "POST",
      credentials: "include",
      headers,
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
