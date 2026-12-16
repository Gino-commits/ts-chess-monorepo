export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type Method = "GET" | "POST" | "PATCH" | "DELETE";

type Params = Record<string, string | number | boolean | null | undefined>;

type Credentials = "include" | "same-origin" | "omit";

type RequestOptions = {
  method?: Method;
  body?: unknown;
  params?: Params;
  headers?: HeadersInit;
  credentials?: Credentials;
};

function buildQuery(params?: Params): string {
  if (!params) return "";

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      search.append(key, String(value));
    }
  }

  const query = search.toString();
  return query ? `?${query}` : "";
}

export async function request<TResponse = unknown>(url: string, { body, headers, method = "GET", params, credentials = "include" }: RequestOptions): Promise<TResponse> {
  const res = await fetch(`${import.meta.env.VITE_API_URL}${url}${buildQuery(params)}`, {
    method,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(res.status, data.message ?? `Error ${res.status}`);
  }

  return res.json();
}
