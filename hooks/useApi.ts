export interface ApiError extends Error {
  status?: number;
}

async function parseJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return {} as T;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const payload = await parseJson<T & { error?: string; message?: string }>(response);
  if (!response.ok) {
    const error: ApiError = new Error(payload.error || payload.message || "Request failed");
    error.status = response.status;
    throw error;
  }
  return payload as T;
}

export async function apiGet<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: "include",
    ...init,
  });
  return handleResponse<T>(response);
}

export async function apiPost<T>(url: string, body: unknown, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    ...init,
  });
  return handleResponse<T>(response);
}

export async function apiPut<T>(url: string, body: unknown, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    ...init,
  });
  return handleResponse<T>(response);
}

export async function apiPatch<T>(url: string, body?: unknown, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    method: "PATCH",
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    ...init,
  });
  return handleResponse<T>(response);
}

export async function apiDelete<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    method: "DELETE",
    credentials: "include",
    ...init,
  });
  return handleResponse<T>(response);
}

export async function apiForm<T>(url: string, formData: FormData, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    credentials: "include",
    body: formData,
    ...init,
  });
  return handleResponse<T>(response);
}
