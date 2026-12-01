// ======================================== //
// Fetch Data from API
// ======================================== //

type FetchOptions = {
  params?: Record<string, string | number>;
  headers?: HeadersInit;
  cache?: RequestCache;
  revalidate?: number;
};

const BASE_URL = process.env.NEXT_PUBLIC_BASE_CMS;

if (!BASE_URL) {
  console.error("BASE_URL is not defined");
}

export async function apiGet<T>(
  endpoint: string,
  options: FetchOptions = {},
): Promise<T | null> {
  const { params, headers, revalidate = 30 } = options;

  if (!BASE_URL) return null;

  try {
    const query = params
      ? "?" +
        new URLSearchParams(
          Object.entries(params).reduce(
            (acc, [key, value]) => {
              acc[key] = String(value);
              return acc;
            },
            {} as Record<string, string>,
          ),
        ).toString()
      : "";

    const baseUrl = BASE_URL.replace(/\/+$/, "") + "/";
    const cleanEndpoint = endpoint.replace(/^\/+/, "");

    const res = await fetch(`${baseUrl}${cleanEndpoint}${query}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      ...(typeof window === "undefined" &&
        revalidate !== undefined && {
          next: { revalidate },
        }),
    });

    if (!res.ok) {
      console.error(`API GET failed: ${endpoint}`, res.status, res.statusText);

      return null;
    }

    return (await res.json()) as T;
  } catch (error) {
    console.error(`API GET error: ${endpoint}`, error);
    return null;
  }
}
